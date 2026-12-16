import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import env from '../config/env.js';
import models from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { getAuthenticatedUser } from './authService.js';

export async function updateUserProfile(userId, payload) {
  const profile = await models.CustomerProfile.findOne({ where: { userId } });
  if (!profile) {
    throw ApiError.notFound('Customer profile not found');
  }

  const sanitized = { ...payload };
  if (sanitized.dob === '') sanitized.dob = null;
  if (sanitized.gender === '') sanitized.gender = null;

  await profile.update(sanitized);
  return getAuthenticatedUser(userId);
}

export async function changeUserPassword(userId, { currentPassword, newPassword }, req = null) {
  const credential = await models.LoginCredential.scope('withSecrets').findOne({ where: { userId } });
  if (!credential) {
    throw ApiError.notFound('Account credentials not found');
  }

  const valid = await bcrypt.compare(currentPassword, credential.passwordHash);
  if (!valid) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  const newHash = await bcrypt.hash(newPassword, env.security.bcryptSaltRounds);
  await credential.update({
    passwordHash: newHash,
    passwordUpdatedAt: new Date(),
    refreshTokenHash: null,
  });

  await recordAuditLog({
    actorUserId: userId,
    action: 'user.password_change',
    entityType: 'user',
    entityId: userId,
    req,
  });

  return true;
}

export async function getCustomerDashboard(userId) {
  const [
    profile,
    libraryItems,
    progressRows,
    latestOrders,
    auditRows,
    bookmarks,
    notifications,
    sharedDiscussions,
    popularBooks,
    newReleases,
    publishedCatalog,
  ] = await Promise.all([
    models.CustomerProfile.findOne({ where: { userId } }),
    models.PersonalLibrary.findAll({
      where: { userId },
      include: [
        {
          model: models.Ebook,
          as: 'ebook',
          include: [
            { model: models.Author, as: 'author' },
            { model: models.Category, as: 'category' },
            { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'isSample'] },
          ],
        },
      ],
      order: [['acquiredAt', 'DESC']],
    }),
    models.ReadingProgress.findAll({
      where: { userId },
      include: [
        {
          model: models.Ebook,
          as: 'ebook',
          include: [{ model: models.Author, as: 'author' }],
        },
      ],
      order: [['lastReadAt', 'DESC']],
    }),
    models.Order.findAll({
      where: { userId },
      include: [
        {
          model: models.OrderItem,
          as: 'items',
          include: [{ model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug', 'coverImageUrl'] }],
        },
      ],
      order: [['orderedAt', 'DESC']],
      limit: 5,
    }),
    models.AuditLog.findAll({
      where: { actorUserId: userId },
      order: [['created_at', 'DESC']],
      limit: 8,
    }),
    models.Bookmark.findAll({
      where: { userId },
      include: [
        {
          model: models.Ebook,
          as: 'ebook',
          attributes: ['id', 'title', 'slug', 'coverImageUrl'],
          include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: 6,
    }),
    models.Notification.findAll({
      where: { userId },
      order: [['created_at', 'DESC']],
      limit: 6,
    }),
    models.SharedDiscussion.findAll({
      include: [
        {
          model: models.User,
          as: 'author',
          attributes: ['id', 'email'],
          include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
        },
        { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug', 'coverImageUrl'] },
        { model: models.BookShare, as: 'share', attributes: ['id', 'shareTokenHash', 'permission'] },
      ],
      order: [['created_at', 'DESC']],
      limit: 5,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      include: [
        { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
        { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
      order: [['downloadsCount', 'DESC'], ['averageRating', 'DESC']],
      limit: 8,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      include: [
        { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
        { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
      order: [['publishedAt', 'DESC'], ['created_at', 'DESC']],
      limit: 6,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      attributes: ['id', 'title', 'slug', 'coverImageUrl', 'categoryId', 'authorId'],
      include: [
        { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
        { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
      limit: 24,
    }),
  ]);

  const seriesMap = new Map();
  for (const book of publishedCatalog) {
    const key = book.category?.slug || `cat-${book.categoryId}`;
    if (!seriesMap.has(key)) {
      seriesMap.set(key, {
        id: book.category?.id || key,
        slug: book.category?.slug || key,
        name: book.category?.name || 'Editorial Collection',
        books: [],
      });
    }
    seriesMap.get(key).books.push(book);
  }
  const seriesCollections = [...seriesMap.values()]
    .filter((c) => c.books.length >= 2)
    .slice(0, 4)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      volumeCount: c.books.length,
      coverBooks: c.books.slice(0, 2),
    }));

  const ownedEbookIds = libraryItems.map((item) => item.ebookId);
  const ownedCategoryIds = [
    ...new Set(libraryItems.map((item) => item.ebook?.categoryId).filter(Boolean)),
  ];

  const recommendedBooks = await models.Ebook.findAll({
    where: {
      status: 'published',
      ...(ownedEbookIds.length > 0 ? { id: { [Op.notIn]: ownedEbookIds } } : {}),
      ...(ownedCategoryIds.length > 0 ? { categoryId: { [Op.in]: ownedCategoryIds } } : {}),
    },
    include: [
      { model: models.Author, as: 'author' },
      { model: models.Category, as: 'category' },
    ],
    order: [
      ['averageRating', 'DESC'],
      ['downloadsCount', 'DESC'],
    ],
    limit: 6,
  });

  let finalRecommendations = recommendedBooks;
  if (finalRecommendations.length === 0) {
    finalRecommendations = await models.Ebook.findAll({
      where: {
        status: 'published',
        ...(ownedEbookIds.length > 0 ? { id: { [Op.notIn]: ownedEbookIds } } : {}),
      },
      include: [
        { model: models.Author, as: 'author' },
        { model: models.Category, as: 'category' },
      ],
      order: [
        ['isFeatured', 'DESC'],
        ['averageRating', 'DESC'],
      ],
      limit: 6,
    });
  }

  const currentlyReading = progressRows.filter(
    (p) => Number(p.progressPercent) > 0 && Number(p.progressPercent) < 100
  );
  const completedBooks = progressRows.filter((p) => Number(p.progressPercent) >= 100);
  const totalSeconds = progressRows.reduce((s, r) => s + Number(r.totalReadingSeconds || 0), 0);
  const streakDays = progressRows.reduce((m, r) => Math.max(m, Number(r.streakDays || 0)), 0);

  return {
    stats: {
      totalBooksOwned: libraryItems.length,
      currentlyReading: currentlyReading.length,
      completedBooks: completedBooks.length,
      recentPurchasesCount: latestOrders.length,
      totalReadingMinutes: Math.round(totalSeconds / 60),
      streakDays,
      bookmarksCount: bookmarks.length,
    },
    readingPreferences: profile?.readingPreferences || {},
    libraryItems,
    readingProgress: progressRows,
    bookmarks,
    notifications,
    sharedActivity: sharedDiscussions,
    popularBooks,
    newReleases,
    seriesCollections,
    latestPurchases: latestOrders,
    recentActivity: auditRows,
    recommendedBooks: finalRecommendations,
  };
}

export async function getPersonalLibrary(userId, filter = 'all') {
  const where = { userId };
  if (filter === 'purchased') {
    where.acquisitionType = 'purchase';
  }

  const items = await models.PersonalLibrary.findAll({
    where,
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        include: [
          { model: models.Author, as: 'author' },
          { model: models.Category, as: 'category' },
          { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
        ],
      },
    ],
    order: [['acquiredAt', 'DESC']],
  });

  const progressMap = new Map(
    (
      await models.ReadingProgress.findAll({
        where: { userId },
      })
    ).map((p) => [p.ebookId, p])
  );

  return items.map((item) => ({
    ...item.toJSON(),
    progress: progressMap.get(item.ebookId) || null,
  }));
}

export async function getReadingHistory(userId) {
  return models.ReadingProgress.findAll({
    where: { userId },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        include: [
          { model: models.Author, as: 'author' },
          { model: models.Category, as: 'category' },
        ],
      },
    ],
    order: [['lastReadAt', 'DESC']],
  });
}

export async function getUserNotifications(userId) {
  return models.Notification.findAll({
    where: { userId },
    order: [['created_at', 'DESC']],
    limit: 50,
  });
}

export async function markNotificationRead(userId, notificationId) {
  const notification = await models.Notification.findOne({
    where: { id: notificationId, userId },
  });
  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }
  await notification.update({ isRead: true, readAt: new Date() });
  return notification;
}

export async function markAllNotificationsRead(userId) {
  await models.Notification.update(
    { isRead: true, readAt: new Date() },
    { where: { userId, isRead: false } }
  );
  return true;
}

export async function deleteUserNotification(userId, notificationId) {
  const deleted = await models.Notification.destroy({ where: { id: notificationId, userId } });
  if (!deleted) throw ApiError.notFound('Notification not found');
  return true;
}

export async function getNotificationPreferences(userId) {
  const [prefs] = await models.NotificationPreference.findOrCreate({
    where: { userId },
    defaults: { userId },
  });
  return prefs;
}

export async function updateNotificationPreferences(userId, payload) {
  const prefs = await getNotificationPreferences(userId);
  await prefs.update(payload);
  return prefs;
}

export async function getUserReviews(userId) {
  return models.Review.findAll({
    where: { userId },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        attributes: ['id', 'title', 'slug', 'coverImageUrl'],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}
