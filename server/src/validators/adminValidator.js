import Joi from 'joi';

export const updateUserSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    roleId: Joi.number().integer().positive(),
    status: Joi.string().valid('active', 'inactive', 'suspended'),
  }).min(1),
};

export const createRoleSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    description: Joi.string().trim().max(500).allow('', null),
    permissionIds: Joi.array().items(Joi.number().integer().positive()).default([]),
  }),
};

export const updateRolePermissionsSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    permissionIds: Joi.array().items(Joi.number().integer().positive()).required(),
  }),
};

export const saveAuthorSchema = {
  body: Joi.object({
    penName: Joi.string().trim().min(2).max(160).required(),
    biography: Joi.string().trim().max(5000).allow('', null),
    website: Joi.string().trim().max(500).allow('', null),
    verified: Joi.boolean(),
  }),
};

export const savePublisherSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(180).required(),
    imprint: Joi.string().trim().max(180).allow('', null),
    contactEmail: Joi.string().trim().email().allow('', null),
    website: Joi.string().trim().max(500).allow('', null),
    verified: Joi.boolean(),
  }),
};

export const saveCategorySchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    description: Joi.string().trim().max(2000).allow('', null),
    parentId: Joi.number().integer().positive().allow(null),
  }),
};

export const moderateReviewSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    moderationStatus: Joi.string().valid('pending', 'approved', 'rejected').required(),
  }),
};

export const resolveReviewReportSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    status: Joi.string().valid('open', 'reviewed', 'dismissed', 'action_taken').required(),
  }),
};

export const updateSettingSchema = {
  body: Joi.object({
    key: Joi.string().trim().min(2).max(120).required(),
    category: Joi.string().trim().min(2).max(80).default('general'),
    valueJson: Joi.any().required(),
  }),
};

export const broadcastAnnouncementSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(3).max(200).required(),
    message: Joi.string().trim().min(5).max(5000).required(),
  }),
};

export const discoverySearchSchema = {
  query: Joi.object({
    provider: Joi.string().valid('all', 'google_books', 'open_library', 'gutendex').default('all'),
    q: Joi.string().trim().max(200).allow(''),
    title: Joi.string().trim().max(200).allow(''),
    author: Joi.string().trim().max(200).allow(''),
    isbn: Joi.string().trim().max(30).allow(''),
    category: Joi.string().trim().max(120).allow(''),
    language: Joi.string().trim().max(20).allow(''),
    year: Joi.string().trim().max(10).allow(''),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(40).default(12),
  }),
};

export const discoveryImportSchema = {
  body: Joi.object({
    book: Joi.object({
      title: Joi.string().trim().min(1).max(255).required(),
      provider: Joi.string().valid('google_books', 'open_library', 'gutendex', 'local').required(),
      providerId: Joi.string().required(),
    })
      .unknown(true)
      .required(),
  }),
};

export const discoveryBatchImportSchema = {
  body: Joi.object({
    provider: Joi.string().valid('all', 'google_books', 'open_library', 'gutendex').default('all'),
    items: Joi.array().items(Joi.object({ title: Joi.string().required() }).unknown(true)).min(1).max(40).required(),
  }),
};
