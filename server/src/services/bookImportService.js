import crypto from 'node:crypto';
import fs from 'node:fs';
import models from '../models/index.js';
import { slugify, uniqueSlug } from '../utils/slugify.js';
import { findExistingDatabaseMatch } from './bookDiscoveryService.js';
import { evaluateExternalRights } from './bookRightsService.js';
import { getStorageAdapter } from './storageAdapter.js';

const USER_AGENT = 'KitabGhar/1.0 (https://kitabghar.local; contact@kitabghar.local)';

async function downloadAuthorizedGutendexEpub(slug, epubUrl) {
  if (!epubUrl) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(epubUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) return null;

    const storage = getStorageAdapter('local');
    const dir = storage.resolvePath('ebooks');
    fs.mkdirSync(dir, { recursive: true });
    const relKey = `ebooks/${slug}.epub`;
    fs.writeFileSync(storage.resolvePath(relKey), buf);
    return {
      storagePath: relKey,
      fileSizeBytes: buf.length,
      checksumSha256: crypto.createHash('sha256').update(buf).digest('hex'),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function importSingleNormalizedBook(normalized, actorUserId = null) {
  if (!normalized || !normalized.title) {
    throw new Error('Invalid book payload: title is required');
  }

  const existing = await findExistingDatabaseMatch(normalized);
  if (existing) {
    return {
      status: 'skipped_duplicate',
      reason: `Matches existing book #${existing.id} (${existing.title})`,
      book: existing,
    };
  }

  const rights = evaluateExternalRights(normalized);
  const categoryName = String(normalized.categories?.[0] || 'Literature & Fiction').slice(0, 95);
  const categorySlug = slugify(categoryName) || 'literature-fiction';

  const [category] = await models.Category.findOrCreate({
    where: { slug: categorySlug },
    defaults: {
      name: categoryName,
      slug: categorySlug,
      description: `${categoryName} catalog`,
    },
  });

  const authorName = String(normalized.authors?.[0] || 'Unknown Author').slice(0, 118);
  const [author] = await models.Author.findOrCreate({
    where: { penName: authorName },
    defaults: {
      penName: authorName,
      verified: false,
    },
  });

  const publisherName = String(normalized.publisher || 'External Catalog').slice(0, 145);
  const [publisher] = await models.Publisher.findOrCreate({
    where: { name: publisherName },
    defaults: {
      name: publisherName,
      verified: false,
    },
  });

  const slug = await uniqueSlug(models.Ebook, normalized.title);
  const primaryIsbn = normalized.isbn13 || normalized.isbn10 || null;
  let safeIsbn = primaryIsbn ? String(primaryIsbn).slice(0, 20) : null;
  if (safeIsbn) {
    const isbnTaken = await models.Ebook.findOne({ where: { isbn: safeIsbn } });
    if (isbnTaken) safeIsbn = null;
  }

  const ebook = await models.Ebook.create({
    title: String(normalized.title).slice(0, 255),
    slug,
    subtitle: normalized.subtitle ? String(normalized.subtitle).slice(0, 255) : null,
    isbn: safeIsbn,
    isbn10: normalized.isbn10 ? String(normalized.isbn10).slice(0, 20) : null,
    isbn13: normalized.isbn13 ? String(normalized.isbn13).slice(0, 20) : null,
    genre: categoryName,
    summary: normalized.description
      ? String(normalized.description).slice(0, 600)
      : `${normalized.title} — cataloged via ${normalized.provider}`,
    description: normalized.description || null,
    language: String(normalized.language || 'English').slice(0, 40),
    pageCount: normalized.pageCount || null,
    edition: normalized.edition ? String(normalized.edition).slice(0, 40) : null,
    publicationYear: normalized.publicationYear || null,
    price: 0,
    currency: 'INR',
    status: 'published',
    drmProtected: false,
    coverImageUrl: normalized.coverUrl || null,
    authorId: author.id,
    publisherId: publisher.id,
    categoryId: category.id,
    publishedAt: new Date(),
    provider: normalized.provider || 'local',
    providerId: normalized.providerId ? String(normalized.providerId).slice(0, 120) : null,
    sourceUrl: normalized.sourceUrl ? String(normalized.sourceUrl).slice(0, 600) : null,
    previewUrl: normalized.previewUrl ? String(normalized.previewUrl).slice(0, 600) : null,
    accessStatus: rights.accessStatus,
    rightsStatus: rights.rightsStatus,
    licenseInfo: rights.licenseInfo ? String(rights.licenseInfo).slice(0, 500) : null,
    subjectsJson: Array.isArray(normalized.subjects) ? normalized.subjects.slice(0, 15) : null,
    metadataJson: {
      authors: normalized.authors || [],
      publicationDate: normalized.publicationDate || null,
      rawAccessInfo: normalized.rawAccessInfo || null,
    },
  });

  // Only store an eBook file if rights allow full download (e.g. eligible Gutendex EPUB)
  if (rights.allowFullDownload && normalized.rawAccessInfo?.epubUrl) {
    const fileMeta = await downloadAuthorizedGutendexEpub(slug, normalized.rawAccessInfo.epubUrl);
    if (fileMeta) {
      await models.EbookFile.create({
        ebookId: ebook.id,
        format: 'epub',
        storagePath: fileMeta.storagePath,
        fileSizeBytes: fileMeta.fileSizeBytes,
        checksumSha256: fileMeta.checksumSha256,
        isSample: false,
        uploadedByUserId: actorUserId,
      });
    } else if (ebook.accessStatus === 'free_authorized') {
      await ebook.update({
        accessStatus: normalized.previewUrl ? 'preview_available' : 'catalog_only',
      });
    }
  }

  return {
    status: 'imported',
    book: ebook.toJSON(),
  };
}

async function processImportBatch(batchId) {
  const batch = await models.BookImportBatch.findByPk(batchId);
  if (!batch) return;

  await batch.update({ status: 'processing' });
  const items = Array.isArray(batch.itemsJson) ? batch.itemsJson : [];
  const results = [];
  let imported = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    try {
      const outcome = await importSingleNormalizedBook(item, batch.requestedByUserId);
      if (outcome.status === 'imported') imported += 1;
      else skipped += 1;
      results.push({ index: i, title: item.title, provider: item.provider, ...outcome });
    } catch (err) {
      failed += 1;
      results.push({
        index: i,
        title: item?.title || 'Unknown',
        provider: item?.provider || 'unknown',
        status: 'failed',
        error: err?.message || 'Import error',
      });
    }

    await batch.update({
      processedItems: i + 1,
      importedItems: imported,
      skippedDuplicates: skipped,
      failedItems: failed,
      resultsJson: results,
    });
  }

  const finalStatus =
    failed > 0 && imported === 0 && skipped === 0
      ? 'failed'
      : failed > 0
        ? 'partial_failure'
        : 'completed';

  await batch.update({ status: finalStatus, resultsJson: results });
}

export async function enqueueBatchImport({ items = [], provider = 'all', userId = null, runSync = false }) {
  const batch = await models.BookImportBatch.create({
    requestedByUserId: userId,
    provider,
    status: 'queued',
    totalItems: items.length,
    processedItems: 0,
    importedItems: 0,
    skippedDuplicates: 0,
    failedItems: 0,
    itemsJson: items,
    resultsJson: [],
  });

  if (runSync) {
    await processImportBatch(batch.id);
    return models.BookImportBatch.findByPk(batch.id);
  }

  setImmediate(() => {
    processImportBatch(batch.id).catch(() => {});
  });

  return batch;
}

export async function retryFailedBatchItems(batchId, userId = null) {
  const prev = await models.BookImportBatch.findByPk(batchId);
  if (!prev) return null;
  const failedIndices = new Set(
    (prev.resultsJson || []).filter((r) => r.status === 'failed').map((r) => r.index)
  );
  const retryItems = (prev.itemsJson || []).filter((_, idx) => failedIndices.has(idx));
  if (retryItems.length === 0) {
    return prev;
  }
  return enqueueBatchImport({
    items: retryItems,
    provider: prev.provider,
    userId: userId || prev.requestedByUserId,
  });
}

export async function getBatchStatus(batchId) {
  return models.BookImportBatch.findByPk(batchId);
}

export async function listRecentImportBatches(limit = 10) {
  return models.BookImportBatch.findAll({
    order: [['created_at', 'DESC']],
    limit,
  });
}
