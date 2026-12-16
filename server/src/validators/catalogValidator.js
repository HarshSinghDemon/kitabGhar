import Joi from 'joi';

export const listBooksSchema = {
  query: Joi.object({
    q: Joi.string().trim().max(200).allow(''),
    category: Joi.string().trim().max(120).allow(''),
    genre: Joi.string().trim().max(100).allow(''),
    language: Joi.string().trim().max(40).allow(''),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    minRating: Joi.number().min(0).max(5),
    freeOnly: Joi.boolean(),
    offerOnly: Joi.boolean(),
    provider: Joi.string().valid('local', 'google_books', 'open_library', 'gutendex').allow(''),
    status: Joi.string().valid('published', 'draft', 'archived'),
    shelf: Joi.string().trim().max(60).allow(''),
    sort: Joi.string().valid('popular', 'newest', 'price_asc', 'price_desc', 'rating').default('popular'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(12),
  }),
};

export const createBookSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(2).max(255).required(),
    subtitle: Joi.string().trim().max(255).allow('', null),
    isbn: Joi.string().trim().max(20).allow('', null),
    genre: Joi.string().trim().max(100).allow('', null),
    summary: Joi.string().trim().max(1500).allow('', null),
    description: Joi.string().trim().max(10000).allow('', null),
    language: Joi.string().trim().max(40).default('English'),
    pageCount: Joi.number().integer().min(1).allow(null),
    edition: Joi.string().trim().max(40).allow('', null),
    price: Joi.number().min(0).default(0),
    discountPrice: Joi.number().min(0).allow(null),
    categoryId: Joi.number().integer().positive().required(),
    authorId: Joi.number().integer().positive().allow(null),
    publisherId: Joi.number().integer().positive().allow(null),
    status: Joi.string().valid('draft', 'published', 'archived').default('draft'),
    drmProtected: Joi.boolean().default(true),
    tags: Joi.array().items(Joi.string().trim().max(50)).max(10).default([]),
  }),
};

export const updateBookSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(2).max(255),
    subtitle: Joi.string().trim().max(255).allow('', null),
    isbn: Joi.string().trim().max(20).allow('', null),
    genre: Joi.string().trim().max(100).allow('', null),
    summary: Joi.string().trim().max(1500).allow('', null),
    description: Joi.string().trim().max(10000).allow('', null),
    language: Joi.string().trim().max(40),
    pageCount: Joi.number().integer().min(1).allow(null),
    edition: Joi.string().trim().max(40).allow('', null),
    price: Joi.number().min(0),
    discountPrice: Joi.number().min(0).allow(null),
    categoryId: Joi.number().integer().positive(),
    authorId: Joi.number().integer().positive(),
    publisherId: Joi.number().integer().positive().allow(null),
    status: Joi.string().valid('draft', 'published', 'archived'),
    drmProtected: Joi.boolean(),
    isFeatured: Joi.boolean(),
    isTrending: Joi.boolean(),
    isSpecialOffer: Joi.boolean(),
    tags: Joi.array().items(Joi.string().trim().max(50)).max(10),
  }).min(1),
};

export const updateBookStatusSchema = {
  body: Joi.object({
    status: Joi.string().valid('draft', 'published', 'archived').required(),
  }),
};

export const createReviewSchema = {
  body: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().trim().max(150).allow('', null),
    comment: Joi.string().trim().min(5).max(3000).required(),
  }),
};

export const reportReviewSchema = {
  body: Joi.object({
    reason: Joi.string().trim().min(5).max(255).required(),
  }),
};
