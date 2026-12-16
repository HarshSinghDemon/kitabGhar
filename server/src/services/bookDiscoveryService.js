import { Op } from 'sequelize';
import models from '../models/index.js';
import {
  buildDedupeKeys,
  deduplicateNormalizedBooks,
  normalizeGoogleBook,
  normalizeGutendexBook,
  normalizeOpenLibraryBook,
  normalizeTextKey,
} from './bookNormalizationService.js';
import { searchGoogleBooks } from './bookProviders/googleBooksProvider.js';
import { searchGutendex } from './bookProviders/gutendexProvider.js';
import { searchOpenLibrary } from './bookProviders/openLibraryProvider.js';
import { evaluateExternalRights } from './bookRightsService.js';

const SEARCH_CACHE = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function getCached(key) {
  const entry = SEARCH_CACHE.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    SEARCH_CACHE.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value) {
  if (SEARCH_CACHE.size > 150) {
    const firstKey = SEARCH_CACHE.keys().next().value;
    SEARCH_CACHE.delete(firstKey);
  }
  SEARCH_CACHE.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function findExistingDatabaseMatch(normalized) {
  const orConditions = [];
  if (normalized.isbn13) {
    orConditions.push({ isbn13: normalized.isbn13 }, { isbn: normalized.isbn13 });
  }
  if (normalized.isbn10) {
    orConditions.push({ isbn10: normalized.isbn10 }, { isbn: normalized.isbn10 });
  }
  if (normalized.provider && normalized.providerId) {
    orConditions.push({
      provider: normalized.provider,
      providerId: String(normalized.providerId),
    });
  }

  let match = null;
  if (orConditions.length > 0) {
    match = await models.Ebook.findOne({
      where: { [Op.or]: orConditions },
      attributes: ['id', 'title', 'slug', 'provider', 'providerId', 'accessStatus', 'isbn13', 'isbn10'],
    });
  }

  if (!match && normalized.title) {
    const candidates = await models.Ebook.findAll({
      where: { title: { [Op.like]: `%${normalized.title.slice(0, 40)}%` } },
      include: [{ model: models.Author, as: 'author', attributes: ['penName'] }],
      attributes: ['id', 'title', 'slug', 'provider', 'providerId', 'accessStatus', 'isbn13', 'isbn10'],
      limit: 8,
    });
    const targetTitle = normalizeTextKey(normalized.title);
    const targetAuthor = normalizeTextKey(normalized.authors?.[0] || '');
    match =
      candidates.find((c) => {
        const tMatch = normalizeTextKey(c.title) === targetTitle;
        const aMatch = !targetAuthor || normalizeTextKey(c.author?.penName || '') === targetAuthor;
        return tMatch && aMatch;
      }) || null;
  }

  return match ? match.toJSON() : null;
}

export async function discoverExternalBooks({
  provider = 'all',
  q = '',
  title = '',
  author = '',
  isbn = '',
  category = '',
  language = '',
  year = '',
  page = 1,
  limit = 12,
} = {}) {
  const cacheKey = JSON.stringify({ provider, q, title, author, isbn, category, language, year, page, limit });
  const cached = getCached(cacheKey);

  let rawResults;
  if (cached) {
    rawResults = cached;
  } else {
    const tasks = [];
    const perProviderLimit = provider === 'all' ? Math.max(4, Math.ceil(Number(limit) / 3)) : Number(limit);

    if (provider === 'all' || provider === 'google_books') {
      tasks.push(
        searchGoogleBooks({ q, title, author, isbn, category, language, year, page, limit: perProviderLimit }).then(
          (res) => ({
            ...res,
            normalized: res.items.map(normalizeGoogleBook),
          })
        )
      );
    }
    if (provider === 'all' || provider === 'open_library') {
      tasks.push(
        searchOpenLibrary({ q, title, author, isbn, category, language, year, page, limit: perProviderLimit }).then(
          (res) => ({
            ...res,
            normalized: res.items.map(normalizeOpenLibraryBook),
          })
        )
      );
    }
    if (provider === 'all' || provider === 'gutendex') {
      tasks.push(
        searchGutendex({
          q: q || [title, author].filter(Boolean).join(' '),
          category,
          language,
          page,
          limit: perProviderLimit,
        }).then((res) => ({
          ...res,
          normalized: res.items.map(normalizeGutendexBook),
        }))
      );
    }

    const settled = await Promise.all(tasks);
    const combined = settled.flatMap((s) => s.normalized);
    const deduped = deduplicateNormalizedBooks(combined).map((book) => {
      const rights = evaluateExternalRights(book);
      return {
        ...book,
        accessStatus: rights.accessStatus,
        rightsStatus: rights.rightsStatus,
        licenseInfo: rights.licenseInfo,
        dedupeKeys: buildDedupeKeys(book),
      };
    });

    rawResults = {
      items: deduped,
      totalEstimated: settled.reduce((sum, s) => sum + (s.total || 0), 0),
      providerStatuses: settled.map((s) => ({
        provider: s.provider,
        count: s.normalized.length,
        total: s.total,
        rateLimited: Boolean(s.rateLimited),
        error: s.error || null,
      })),
    };
    setCached(cacheKey, rawResults);
  }

  // Always enrich with fresh DB match status
  const enriched = await Promise.all(
    rawResults.items.map(async (item) => ({
      ...item,
      existingMatch: await findExistingDatabaseMatch(item),
    }))
  );

  return {
    provider,
    page: Number(page) || 1,
    limit: Number(limit) || 12,
    totalEstimated: rawResults.totalEstimated,
    providerStatuses: rawResults.providerStatuses,
    items: enriched,
  };
}
