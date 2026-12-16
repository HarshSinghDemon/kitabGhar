import fs from 'node:fs';
import path from 'node:path';
import { Op, Sequelize } from 'sequelize';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { parseNaturalLanguageQuery } from '../utils/nlpSearchParser.js';
import { slugify, uniqueSlug } from '../utils/slugify.js';
import { getPartnerBookstoreLinks } from './partnerBookstoreAdapter.js';

const publicBookIncludes = [
  { model: models.Author, as: 'author', attributes: ['id', 'penName', 'verified'] },
  { model: models.Publisher, as: 'publisher', attributes: ['id', 'name', 'verified'] },
  { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
  { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
  { model: models.Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
];

function buildSortOrder(sort) {
  switch (sort) {
    case 'newest':
      return [['publishedAt', 'DESC'], ['created_at', 'DESC']];
    case 'price_asc':
      return [[sequelize.literal('COALESCE(Ebook.discount_price, Ebook.price)'), 'ASC']];
    case 'price_desc':
      return [[sequelize.literal('COALESCE(Ebook.discount_price, Ebook.price)'), 'DESC']];
    case 'rating':
      return [['averageRating', 'DESC'], ['reviewCount', 'DESC']];
    case 'popular':
    default:
      return [['downloadsCount', 'DESC'], ['averageRating', 'DESC']];
  }
}

export async function getHomepageShowcase() {
  const baseQuery = {
    where: { status: 'published' },
    include: publicBookIncludes,
  };

  const [
    featuredBooks,
    popularBooks,
    newReleases,
    trendingBooks,
    specialOffers,
    recommendedBooks,
    categories,
    featuredAuthors,
  ] = await Promise.all([
    models.Ebook.findAll({ ...baseQuery, where: { status: 'published', isFeatured: true }, limit: 6 }),
    models.Ebook.findAll({ ...baseQuery, order: [['downloadsCount', 'DESC']], limit: 8 }),
    models.Ebook.findAll({ ...baseQuery, order: [['publishedAt', 'DESC'], ['created_at', 'DESC']], limit: 6 }),
    models.Ebook.findAll({ ...baseQuery, where: { status: 'published', isTrending: true }, limit: 6 }),
    models.Ebook.findAll({ ...baseQuery, where: { status: 'published', isSpecialOffer: true }, limit: 6 }),
    models.Ebook.findAll({ ...baseQuery, order: [['averageRating', 'DESC'], ['reviewCount', 'DESC']], limit: 6 }),
    models.Category.findAll({
      attributes: [
        'id',
        'name',
        'slug',
        'description',
        [sequelize.fn('COUNT', sequelize.col('ebooks.id')), 'bookCount'],
      ],
      include: [
        {
          model: models.Ebook,
          as: 'ebooks',
          attributes: [],
          where: { status: 'published' },
          required: false,
        },
      ],
      group: ['Category.id'],
      subQuery: false,
      order: [[sequelize.literal('bookCount'), 'DESC'], ['name', 'ASC']],
      limit: 8,
    }),
    models.Author.findAll({
      where: { verified: true },
      limit: 6,
      order: [['id', 'ASC']],
    }),
  ]);

  return {
    featuredBooks,
    popularBooks,
    newReleases,
    trendingBooks,
    specialOffers,
    recommendedBooks,
    categories,
    featuredAuthors,
  };
}

export async function queryBooks(filters, userId = null, recordHistory = false) {
  const nlp = filters.q ? parseNaturalLanguageQuery(filters.q) : null;
  const mergedFilters = {
    ...filters,
    ...(nlp?.extractedFilters || {}),
  };

  const {
    q = '',
    category = '',
    genre = '',
    language = '',
    minPrice,
    maxPrice,
    minRating,
    freeOnly,
    offerOnly,
    provider,
    sort = 'popular',
    page = 1,
    limit = 12,
  } = mergedFilters;

  const where = { status: 'published' };
  const andConditions = [];

  if (provider) {
    andConditions.push({ provider });
  }

  if (genre) {
    andConditions.push({ genre: { [Op.like]: `%${genre}%` } });
  }
  if (language) {
    andConditions.push({ language });
  }
  if (minRating !== undefined) {
    andConditions.push({ averageRating: { [Op.gte]: Number(minRating) } });
  }
  if (freeOnly) {
    andConditions.push({ price: 0 });
  }
  if (offerOnly) {
    andConditions.push({ isSpecialOffer: true });
  }
  if (minPrice !== undefined && Number.isFinite(Number(minPrice))) {
    andConditions.push(
      Sequelize.where(
        Sequelize.fn('COALESCE', Sequelize.col('Ebook.discount_price'), Sequelize.col('Ebook.price')),
        { [Op.gte]: Number(minPrice) }
      )
    );
  }
  if (maxPrice !== undefined && Number.isFinite(Number(maxPrice))) {
    andConditions.push(
      Sequelize.where(
        Sequelize.fn('COALESCE', Sequelize.col('Ebook.discount_price'), Sequelize.col('Ebook.price')),
        { [Op.lte]: Number(maxPrice) }
      )
    );
  }

  let categoryWhere = undefined;
  if (category) {
    categoryWhere = /^\d+$/.test(String(category)) ? { id: Number(category) } : { slug: String(category) };
  }

  if (q && q.trim()) {
    const keywordList = nlp?.isConversational && nlp.keywords.length > 0 ? nlp.keywords : [q.trim()];
    for (const kw of keywordList) {
      const term = `%${kw}%`;
      andConditions.push({
        [Op.or]: [
          { title: { [Op.like]: term } },
          { subtitle: { [Op.like]: term } },
          { genre: { [Op.like]: term } },
          { summary: { [Op.like]: term } },
          { description: { [Op.like]: term } },
          { isbn: { [Op.like]: term } },
          { '$author.pen_name$': { [Op.like]: term } },
          { '$publisher.name$': { [Op.like]: term } },
          { '$category.name$': { [Op.like]: term } },
        ],
      });
    }
  }

  if (andConditions.length > 0) {
    where[Op.and] = andConditions;
  }

  const offset = (Number(page) - 1) * Number(limit);

  const { count, rows } = await models.Ebook.findAndCountAll({
    where,
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName', 'verified'] },
      { model: models.Publisher, as: 'publisher', attributes: ['id', 'name', 'verified'] },
      {
        model: models.Category,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
        ...(categoryWhere ? { where: categoryWhere, required: true } : {}),
      },
      { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
    ],
    distinct: true,
    subQuery: false,
    order: buildSortOrder(sort),
    limit: Number(limit),
    offset,
  });

  if (recordHistory && userId && q && q.trim()) {
    await models.SearchHistory.create({
      userId,
      query: q.trim(),
      filtersJson: { category, genre, language, minPrice, maxPrice, minRating, sort },
      resultsCount: count,
    });
  }

  // Personalized search ranking boost (strictly private to current user)
  let finalBooks = rows;
  if (userId && rows.length > 1 && sort === 'popular') {
    const userShelf = await models.PersonalLibrary.findAll({
      where: { userId },
      include: [{ model: models.Ebook, as: 'ebook', attributes: ['categoryId'] }],
    });
    const preferredCats = new Set(userShelf.map((s) => s.ebook?.categoryId).filter(Boolean));
    if (preferredCats.size > 0) {
      finalBooks = [...rows].sort((a, b) => {
        const aBoost = preferredCats.has(a.categoryId) ? 1 : 0;
        const bBoost = preferredCats.has(b.categoryId) ? 1 : 0;
        return bBoost - aBoost;
      });
    }
  }

  return {
    books: finalBooks,
    interpretedQuery: nlp?.isConversational ? nlp : null,
    pagination: {
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.max(1, Math.ceil(count / Number(limit))),
    },
  };
}

export async function autocompleteSearch(q) {
  const trimmed = String(q || '').trim();
  if (!trimmed) return { books: [], authors: [], categories: [] };
  const term = `%${trimmed}%`;

  const [books, authors, categories] = await Promise.all([
    models.Ebook.findAll({
      where: {
        status: 'published',
        [Op.or]: [{ title: { [Op.like]: term } }, { isbn: { [Op.like]: term } }],
      },
      attributes: ['id', 'title', 'slug', 'coverImageUrl'],
      include: [{ model: models.Author, as: 'author', attributes: ['penName'] }],
      limit: 5,
    }),
    models.Author.findAll({
      where: { penName: { [Op.like]: term } },
      attributes: ['id', 'penName'],
      limit: 4,
    }),
    models.Category.findAll({
      where: { name: { [Op.like]: term } },
      attributes: ['id', 'name', 'slug'],
      limit: 4,
    }),
  ]);

  return { books, authors, categories };
}

export async function getUserSearchHistory(userId) {
  return models.SearchHistory.findAll({
    where: { userId },
    order: [['created_at', 'DESC']],
    limit: 10,
  });
}

export async function getBookDetail(idOrSlug, actor = null) {
  const where = /^\d+$/.test(String(idOrSlug)) ? { id: Number(idOrSlug) } : { slug: String(idOrSlug) };

  const book = await models.Ebook.findOne({
    where,
    include: [
      ...publicBookIncludes,
      {
        model: models.Review,
        as: 'reviews',
        where: { moderationStatus: 'approved' },
        required: false,
        include: [
          {
            model: models.User,
            as: 'user',
            attributes: ['id'],
            include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
          },
        ],
      },
    ],
    order: [[{ model: models.Review, as: 'reviews' }, 'created_at', 'DESC']],
  });

  if (!book) {
    throw ApiError.notFound('Book not found');
  }

  const isPrivileged = actor?.role === 'admin' || actor?.role === 'institutional_admin';
  const isAuthorOwner = book.author?.id && actor?.sub && (await models.Author.findOne({ where: { id: book.author.id, userId: actor.sub } }));
  const isPublisherOwner =
    book.publisher?.id && actor?.sub && (await models.Publisher.findOne({ where: { id: book.publisher.id, userId: actor.sub } }));

  if (book.status !== 'published' && !isPrivileged && !isAuthorOwner && !isPublisherOwner) {
    throw ApiError.notFound('Book not found');
  }

  const [relatedBooks, similarAuthorBooks] = await Promise.all([
    models.Ebook.findAll({
      where: {
        status: 'published',
        categoryId: book.categoryId,
        id: { [Op.ne]: book.id },
      },
      include: publicBookIncludes,
      limit: 4,
    }),
    models.Ebook.findAll({
      where: {
        status: 'published',
        authorId: book.authorId,
        id: { [Op.ne]: book.id },
      },
      include: publicBookIncludes,
      limit: 4,
    }),
  ]);

  let entitlement = {
    isOwned: false,
    hasActiveSubscription: false,
    canDownload: Number(book.price) === 0,
    inWishlist: false,
    inCart: false,
  };

  if (actor?.sub) {
    const [owned, activeSub, wish, cart] = await Promise.all([
      models.PersonalLibrary.findOne({ where: { userId: actor.sub, ebookId: book.id } }),
      models.Subscription.findOne({
        where: { userId: actor.sub, status: 'active', endsAt: { [Op.gt]: new Date() } },
      }),
      models.WishlistItem.findOne({ where: { userId: actor.sub, ebookId: book.id } }),
      models.CartItem.findOne({ where: { userId: actor.sub, ebookId: book.id } }),
    ]);

    entitlement = {
      isOwned: Boolean(owned),
      hasActiveSubscription: Boolean(activeSub),
      canDownload: Boolean(owned) || Boolean(activeSub) || Number(book.price) === 0,
      inWishlist: Boolean(wish),
      inCart: Boolean(cart),
    };
  }

  return {
    book,
    relatedBooks,
    similarAuthorBooks,
    entitlement,
    partnerLinks: getPartnerBookstoreLinks(book),
  };
}

export async function assertBookManagementPermission(bookId, actor) {
  const book = await models.Ebook.findByPk(bookId, {
    include: [
      { model: models.Author, as: 'author' },
      { model: models.Publisher, as: 'publisher' },
    ],
  });

  if (!book) {
    throw ApiError.notFound('eBook not found');
  }

  if (actor.role === 'admin') {
    return book;
  }

  if (actor.role === 'author') {
    const author = await models.Author.findOne({ where: { userId: actor.sub } });
    if (author && book.authorId === author.id) return book;
  }

  if (actor.role === 'publisher') {
    const publisher = await models.Publisher.findOne({ where: { userId: actor.sub } });
    if (publisher && book.publisherId === publisher.id) return book;
  }

  throw ApiError.forbidden('You are not authorized to manage this eBook');
}

async function syncBookTags(ebookId, tagNames = [], transaction) {
  const tagIds = [];
  for (const rawName of tagNames) {
    const name = rawName.trim();
    if (!name) continue;
    const slug = slugify(name);
    if (!slug) continue;
    const [tag] = await models.Tag.findOrCreate({
      where: { slug },
      defaults: { name, slug },
      transaction,
    });
    tagIds.push(tag.id);
  }
  await models.EbookTag.destroy({ where: { ebookId }, transaction });
  if (tagIds.length > 0) {
    await models.EbookTag.bulkCreate(
      tagIds.map((tagId) => ({ ebookId, tagId })),
      { transaction }
    );
  }
}

export async function createBook(payload, actor, req = null) {
  let authorId = payload.authorId;
  let publisherId = payload.publisherId || null;

  if (actor.role === 'author') {
    const author = await models.Author.findOne({ where: { userId: actor.sub } });
    if (!author) throw ApiError.badRequest('Author profile missing for this account');
    authorId = author.id;
  } else if (actor.role === 'publisher') {
    const publisher = await models.Publisher.findOne({ where: { userId: actor.sub } });
    if (!publisher) throw ApiError.badRequest('Publisher profile missing for this account');
    publisherId = publisher.id;
  }

  if (!authorId) {
    throw ApiError.badRequest('An authorId is required to create an eBook');
  }

  const category = await models.Category.findByPk(payload.categoryId);
  if (!category) {
    throw ApiError.badRequest('Selected category does not exist');
  }

  const created = await sequelize.transaction(async (t) => {
    const book = await models.Ebook.create(
      {
        title: payload.title,
        slug: uniqueSlug(payload.title),
        subtitle: payload.subtitle || null,
        isbn: payload.isbn || null,
        genre: payload.genre || null,
        summary: payload.summary || null,
        description: payload.description || null,
        language: payload.language || 'English',
        pageCount: payload.pageCount || null,
        edition: payload.edition || null,
        price: payload.price ?? 0,
        discountPrice: payload.discountPrice ?? null,
        categoryId: payload.categoryId,
        authorId,
        publisherId,
        status: payload.status || 'draft',
        drmProtected: payload.drmProtected ?? true,
        publishedAt: payload.status === 'published' ? new Date() : null,
      },
      { transaction: t }
    );

    if (Array.isArray(payload.tags) && payload.tags.length > 0) {
      await syncBookTags(book.id, payload.tags, t);
    }

    return book;
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.create',
    entityType: 'ebook',
    entityId: created.id,
    req,
    details: { title: created.title, status: created.status },
  });

  return models.Ebook.findByPk(created.id, { include: publicBookIncludes });
}

export async function updateBook(bookId, payload, actor, req = null) {
  const book = await assertBookManagementPermission(bookId, actor);

  await sequelize.transaction(async (t) => {
    const updates = { ...payload };
    delete updates.tags;

    if (updates.status === 'published' && !book.publishedAt) {
      updates.publishedAt = new Date();
    }

    if (actor.role !== 'admin') {
      delete updates.isFeatured;
      delete updates.isTrending;
      delete updates.isSpecialOffer;
    }

    await book.update(updates, { transaction: t });

    if (Array.isArray(payload.tags)) {
      await syncBookTags(book.id, payload.tags, t);
    }
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.update',
    entityType: 'ebook',
    entityId: book.id,
    req,
  });

  return models.Ebook.findByPk(book.id, { include: publicBookIncludes });
}

export async function updateBookStatus(bookId, status, actor, req = null) {
  const book = await assertBookManagementPermission(bookId, actor);
  await book.update({
    status,
    publishedAt: status === 'published' && !book.publishedAt ? new Date() : book.publishedAt,
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: `ebook.status_${status}`,
    entityType: 'ebook',
    entityId: book.id,
    req,
  });

  return book;
}

export async function deleteBook(bookId, actor, req = null) {
  const book = await assertBookManagementPermission(bookId, actor);
  await book.update({ status: 'archived' });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.archive',
    entityType: 'ebook',
    entityId: book.id,
    req,
  });

  return true;
}

export async function resolveBookFileForStreaming(
  bookId,
  format,
  isSample,
  actor,
  allowPublicFree = false
) {
  const book = await models.Ebook.findByPk(bookId, {
    include: [{ model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'isSample'] }],
  });
  if (!book || book.status !== 'published') {
    throw ApiError.notFound('eBook not found');
  }

  if (book.accessStatus === 'catalog_only' || book.accessStatus === 'unavailable') {
    throw ApiError.forbidden(
      'This catalog entry provides metadata and provider preview links only; no full-text file is available.'
    );
  }

  const isFree = Number(book.price) === 0;

  if (!isSample && !(allowPublicFree && isFree)) {
    if (!actor?.sub) {
      throw ApiError.unauthorized('Sign in required to download full eBook');
    }

    const isAdmin = actor.role === 'admin';
    const [owned, activeSub] = await Promise.all([
      models.PersonalLibrary.findOne({ where: { userId: actor.sub, ebookId: book.id } }),
      models.Subscription.findOne({
        where: { userId: actor.sub, status: 'active', endsAt: { [Op.gt]: new Date() } },
      }),
    ]);

    if (!isFree && !isAdmin && !owned && !activeSub) {
      throw ApiError.forbidden('Purchase or active subscription required to access this eBook');
    }
  }

  const requestedFormat = format ? format.toLowerCase() : null;
  let fileRecord = requestedFormat
    ? await models.EbookFile.findOne({
        where: {
          ebookId: book.id,
          format: requestedFormat,
          isSample,
        },
      })
    : null;

  if (!fileRecord && !format) {
    fileRecord = await models.EbookFile.findOne({
      where: { ebookId: book.id, isSample },
      order: [['id', 'ASC']],
    });
  }

  if (!fileRecord) {
    throw ApiError.notFound(`Requested ${format.toUpperCase()} file is unavailable`);
  }

  const absolutePath = path.resolve(env.uploads.dir, fileRecord.storagePath);
  if (!absolutePath.startsWith(path.resolve(env.uploads.dir)) || !fs.existsSync(absolutePath)) {
    throw ApiError.notFound('Stored file missing on server');
  }

  if (!isSample) {
    await book.increment('downloadsCount', { by: 1 });
  }

  return {
    book,
    fileRecord,
    absolutePath,
  };
}
