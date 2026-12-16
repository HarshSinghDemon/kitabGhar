import Joi from 'joi';

export const syncProgressSchema = {
  body: Joi.object({
    currentLocation: Joi.string().trim().max(255).allow('', null),
    currentPage: Joi.number().integer().min(1).default(1),
    totalPages: Joi.number().integer().min(1).allow(null),
    progressPercent: Joi.number().min(0).max(100).required(),
    deltaSeconds: Joi.number().integer().min(0).max(14400).default(0),
    clientTimestamp: Joi.date().iso().allow(null),
    expectedVersion: Joi.number().integer().min(1).allow(null),
  }),
};

export const shelfStatusSchema = {
  body: Joi.object({
    readingStatus: Joi.string().valid('want_to_read', 'currently_reading', 'completed').required(),
  }),
};

export const preferencesSchema = {
  body: Joi.object({
    theme: Joi.string().valid('light', 'dark', 'sepia', 'high-contrast').default('light'),
    fontSize: Joi.number().integer().min(12).max(32).default(18),
    fontFamily: Joi.string().valid('serif', 'sans', 'dyslexic').default('serif'),
    lineHeight: Joi.number().min(1.2).max(2.4).default(1.7),
    readingWidth: Joi.string().valid('narrow', 'medium', 'wide').default('medium'),
    pageLayout: Joi.string().valid('paginated', 'scrolled').default('paginated'),
    ttsRate: Joi.number().min(0.5).max(2.0).default(1.0),
    readingScheduleDays: Joi.array()
      .items(Joi.string().valid('Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'))
      .max(7),
  }),
};

export const bookmarkSchema = {
  body: Joi.object({
    location: Joi.string().trim().min(1).max(255).required(),
    pageNumber: Joi.number().integer().min(1).allow(null),
    label: Joi.string().trim().max(150).allow('', null),
  }),
};

export const annotationSchema = {
  body: Joi.object({
    locationStart: Joi.string().trim().min(1).max(255).required(),
    locationEnd: Joi.string().trim().max(255).allow('', null),
    highlightedText: Joi.string().trim().max(2000).allow('', null),
    note: Joi.string().trim().max(4000).allow('', null),
    color: Joi.string().valid('yellow', 'plum', 'emerald', 'sky', 'rose').default('yellow'),
    visibility: Joi.string().valid('private', 'shared_link', 'public').default('private'),
  }),
};

export const createShareSchema = {
  body: Joi.object({
    permission: Joi.string().valid('read_only', 'read_notes', 'collaborate').default('read_notes'),
    expiresInHours: Joi.number().integer().min(1).max(720).default(72),
    recipientEmail: Joi.string().email().allow('', null),
    title: Joi.string().trim().max(150).allow('', null),
  }),
};

export const discussionSchema = {
  body: Joi.object({
    message: Joi.string().trim().min(2).max(3000).required(),
    locationRef: Joi.string().trim().max(255).allow('', null),
    parentId: Joi.number().integer().positive().allow(null),
    shareId: Joi.number().integer().positive().allow(null),
  }),
};
