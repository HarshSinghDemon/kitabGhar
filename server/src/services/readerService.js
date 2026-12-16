import fs from 'node:fs';
import path from 'node:path';
import { Op } from 'sequelize';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { canUserReadOrDownloadBook } from './bookRightsService.js';
import { convertMobiToEpub, getMobiAdapterStatus } from './mobiAdapter.js';

export async function assertReaderEntitlement(ebookId, user) {
  const book = await models.Ebook.findByPk(ebookId, {
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'storagePath', 'fileSizeBytes', 'isSample'] },
    ],
  });

  if (!book || book.status !== 'published') {
    throw ApiError.notFound('eBook not found or not published');
  }

  const isAdmin = user.role === 'admin';

  const [libraryEntry, activeSub] = await Promise.all([
    models.PersonalLibrary.findOne({ where: { userId: user.sub, ebookId: book.id } }),
    models.Subscription.findOne({
      where: { userId: user.sub, status: 'active', endsAt: { [Op.gt]: new Date() } },
    }),
  ]);

  const access = canUserReadOrDownloadBook({
    book,
    hasLibraryEntitlement: Boolean(libraryEntry),
    hasActiveSubscription: Boolean(activeSub),
    isAdmin,
  });

  if (!access.allowed) {
    throw ApiError.forbidden(access.reason || 'You do not have an active entitlement to read this eBook');
  }

  return { book, libraryEntry, activeSub };
}

export async function getReaderSession(ebookId, user) {
  const { book, libraryEntry } = await assertReaderEntitlement(ebookId, user);

  // Ensure free/subscription readers get a personal library shelf record when opening the reader
  let shelfEntry = libraryEntry;
  if (!shelfEntry) {
    [shelfEntry] = await models.PersonalLibrary.findOrCreate({
      where: { userId: user.sub, ebookId: book.id },
      defaults: {
        userId: user.sub,
        ebookId: book.id,
        acquisitionType: Number(book.price) === 0 ? 'free' : 'subscription',
        readingStatus: 'currently_reading',
      },
    });
  }

  const [progress, bookmarks, annotations, profile] = await Promise.all([
    models.ReadingProgress.findOne({ where: { userId: user.sub, ebookId: book.id } }),
    models.Bookmark.findAll({
      where: { userId: user.sub, ebookId: book.id },
      order: [['pageNumber', 'ASC'], ['created_at', 'DESC']],
    }),
    models.Annotation.findAll({
      where: { userId: user.sub, ebookId: book.id },
      order: [['created_at', 'DESC']],
    }),
    models.CustomerProfile.findOne({ where: { userId: user.sub } }),
  ]);

  const fullFiles = (book.files || []).filter((f) => !f.isSample);
  const availableFormats = fullFiles.map((f) => f.format);

  return {
    book: {
      id: book.id,
      title: book.title,
      subtitle: book.subtitle,
      slug: book.slug,
      author: book.author,
      category: book.category,
      pageCount: book.pageCount,
      coverImageUrl: book.coverImageUrl,
      availableFormats,
    },
    mobiAdapter: getMobiAdapterStatus(),
    shelfStatus: shelfEntry.readingStatus,
    progress,
    bookmarks,
    annotations,
    preferences: profile?.readingPreferences || {
      theme: 'light',
      fontSize: 18,
      fontFamily: 'serif',
      lineHeight: 1.7,
      readingWidth: 'medium',
      pageLayout: 'paginated',
      ttsRate: 1.0,
    },
  };
}

export async function resolveReaderStream(ebookId, format, user) {
  const { book } = await assertReaderEntitlement(ebookId, user);
  const normalized = String(format || 'pdf').toLowerCase();

  if (normalized === 'mobi') {
    const mobiFile = (book.files || []).find((f) => f.format === 'mobi' && !f.isSample);
    if (!mobiFile) {
      throw ApiError.notFound('MOBI file not found for this book');
    }
    const sourcePath = path.resolve(env.uploads.dir, mobiFile.storagePath);
    const result = await convertMobiToEpub(sourcePath, book.id);
    if (!result.converted) {
      throw new ApiError(422, result.message, { format: 'mobi', downloadSupported: true });
    }
    return {
      absolutePath: result.outputPath,
      contentType: 'application/epub+zip',
      filename: `${book.slug}.epub`,
    };
  }

  if (!['pdf', 'epub'].includes(normalized)) {
    throw ApiError.badRequest('Format must be pdf, epub, or mobi');
  }

  const fileRecord =
    (book.files || []).find((f) => f.format === normalized && !f.isSample) ||
    (book.files || []).find((f) => f.format === normalized);

  if (!fileRecord) {
    throw ApiError.notFound(`No ${normalized.toUpperCase()} file uploaded for this eBook`);
  }

  const absolutePath = path.resolve(env.uploads.dir, fileRecord.storagePath);
  if (!absolutePath.startsWith(path.resolve(env.uploads.dir)) || !fs.existsSync(absolutePath)) {
    throw ApiError.notFound('Stored eBook file not found');
  }

  return {
    absolutePath,
    contentType: normalized === 'pdf' ? 'application/pdf' : 'application/epub+zip',
    filename: `${book.slug}.${normalized}`,
  };
}

function computeNextStreak(existing, todayStr) {
  if (!existing || !existing.lastSessionDate) return 1;
  if (existing.lastSessionDate === todayStr) return Math.max(1, existing.streakDays || 1);

  const prev = new Date(existing.lastSessionDate);
  const curr = new Date(todayStr);
  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return (existing.streakDays || 1) + 1;
  return 1;
}

export async function syncReadingProgress(ebookId, user, payload) {
  await assertReaderEntitlement(ebookId, user);

  const todayStr = new Date().toISOString().slice(0, 10);

  return sequelize.transaction(async (t) => {
    const existing = await models.ReadingProgress.findOne({
      where: { userId: user.sub, ebookId },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    // Guard against stale client overwriting newer synced progress
    if (existing && payload.clientTimestamp && existing.syncedAt) {
      const incomingTime = new Date(payload.clientTimestamp).getTime();
      const serverTime = new Date(existing.syncedAt).getTime();
      if (incomingTime < serverTime) {
        return {
          conflict: true,
          reason: 'Newer reading progress exists on the server',
          progress: existing,
        };
      }
    }

    if (existing && payload.expectedVersion && payload.expectedVersion < existing.version) {
      return {
        conflict: true,
        reason: 'Reading progress version mismatch; server holds newer state',
        progress: existing,
      };
    }

    const nextStreak = computeNextStreak(existing, todayStr);
    const nextSeconds = (existing?.totalReadingSeconds || 0) + Number(payload.deltaSeconds || 0);
    const now = new Date();

    let progress;
    if (existing) {
      await existing.update(
        {
          currentLocation: payload.currentLocation ?? existing.currentLocation,
          currentPage: payload.currentPage ?? existing.currentPage,
          totalPages: payload.totalPages ?? existing.totalPages,
          progressPercent: payload.progressPercent,
          lastReadAt: now,
          syncedAt: now,
          totalReadingSeconds: nextSeconds,
          lastSessionDate: todayStr,
          streakDays: nextStreak,
          version: existing.version + 1,
        },
        { transaction: t }
      );
      progress = existing;
    } else {
      progress = await models.ReadingProgress.create(
        {
          userId: user.sub,
          ebookId,
          currentLocation: payload.currentLocation || null,
          currentPage: payload.currentPage || 1,
          totalPages: payload.totalPages || null,
          progressPercent: payload.progressPercent,
          lastReadAt: now,
          syncedAt: now,
          totalReadingSeconds: nextSeconds,
          lastSessionDate: todayStr,
          streakDays: 1,
          version: 1,
        },
        { transaction: t }
      );
    }

    const nextStatus = Number(payload.progressPercent) >= 99 ? 'completed' : 'currently_reading';
    await models.PersonalLibrary.update(
      { readingStatus: nextStatus },
      { where: { userId: user.sub, ebookId }, transaction: t }
    );

    return {
      conflict: false,
      progress,
      shelfStatus: nextStatus,
    };
  });
}

export async function updateShelfStatus(ebookId, user, readingStatus) {
  const entry = await models.PersonalLibrary.findOne({
    where: { userId: user.sub, ebookId },
  });
  if (!entry) {
    throw ApiError.notFound('Book not found in your personal library');
  }
  await entry.update({ readingStatus });
  return entry;
}

export async function updateReadingPreferences(userId, prefs) {
  const profile = await models.CustomerProfile.findOne({ where: { userId } });
  if (!profile) throw ApiError.notFound('Profile not found');
  const merged = { ...(profile.readingPreferences || {}), ...prefs };
  await profile.update({ readingPreferences: merged });
  return merged;
}

export async function createBookmark(ebookId, user, payload) {
  await assertReaderEntitlement(ebookId, user);
  return models.Bookmark.create({
    userId: user.sub,
    ebookId,
    location: payload.location,
    pageNumber: payload.pageNumber || null,
    label: payload.label || `Page ${payload.pageNumber || ''}`.trim(),
  });
}

export async function deleteBookmark(bookmarkId, userId) {
  const deleted = await models.Bookmark.destroy({ where: { id: bookmarkId, userId } });
  if (!deleted) throw ApiError.notFound('Bookmark not found');
  return true;
}

export async function createAnnotation(ebookId, user, payload) {
  await assertReaderEntitlement(ebookId, user);
  return models.Annotation.create({
    userId: user.sub,
    ebookId,
    locationStart: payload.locationStart,
    locationEnd: payload.locationEnd || null,
    highlightedText: payload.highlightedText || null,
    note: payload.note || null,
    color: payload.color || 'yellow',
    visibility: payload.visibility || 'private',
  });
}

export async function updateAnnotation(annotationId, userId, payload) {
  const ann = await models.Annotation.findOne({ where: { id: annotationId, userId } });
  if (!ann) throw ApiError.notFound('Annotation not found');
  await ann.update({
    note: payload.note ?? ann.note,
    color: payload.color ?? ann.color,
    visibility: payload.visibility ?? ann.visibility,
  });
  return ann;
}

export async function deleteAnnotation(annotationId, userId) {
  const deleted = await models.Annotation.destroy({ where: { id: annotationId, userId } });
  if (!deleted) throw ApiError.notFound('Annotation not found');
  return true;
}

export async function getReadingStats(userId) {
  const [libraryRows, progressRows, bookmarksCount, annotationsCount] = await Promise.all([
    models.PersonalLibrary.findAll({ where: { userId } }),
    models.ReadingProgress.findAll({
      where: { userId },
      include: [{ model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug', 'coverImageUrl'] }],
      order: [['lastReadAt', 'DESC']],
    }),
    models.Bookmark.count({ where: { userId } }),
    models.Annotation.count({ where: { userId } }),
  ]);

  const totalReadingSeconds = progressRows.reduce((sum, r) => sum + (r.totalReadingSeconds || 0), 0);
  const longestStreak = progressRows.reduce((max, r) => Math.max(max, r.streakDays || 0), 0);

  return {
    shelves: {
      total: libraryRows.length,
      wantToRead: libraryRows.filter((l) => l.readingStatus === 'want_to_read').length,
      currentlyReading: libraryRows.filter((l) => l.readingStatus === 'currently_reading').length,
      completed: libraryRows.filter((l) => l.readingStatus === 'completed').length,
      purchased: libraryRows.filter((l) => l.acquisitionType === 'purchase').length,
      free: libraryRows.filter((l) => l.acquisitionType === 'free').length,
    },
    totalReadingMinutes: Math.round(totalReadingSeconds / 60),
    totalReadingSeconds,
    longestStreakDays: longestStreak,
    bookmarksCount,
    annotationsCount,
    recentProgress: progressRows.slice(0, 10),
  };
}

export async function listUserBookmarks(userId) {
  return models.Bookmark.findAll({
    where: { userId },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        attributes: ['id', 'title', 'slug', 'coverImageUrl', 'pageCount'],
        include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}
