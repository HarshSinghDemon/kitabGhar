import Joi from 'joi';

export const createTicketSchema = {
  body: Joi.object({
    subject: Joi.string().trim().min(3).max(200).required(),
    category: Joi.string()
      .valid('billing', 'technical', 'content', 'account', 'library', 'other')
      .default('other'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
    description: Joi.string().trim().min(5).max(5000).required(),
  }),
};

export const replyTicketSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    message: Joi.string().trim().min(1).max(5000).required(),
  }),
};

export const updateAdminTicketSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    status: Joi.string().valid('open', 'in_progress', 'resolved', 'closed'),
    assignedAdminId: Joi.number().integer().positive().allow(null),
    resolutionNotes: Joi.string().trim().max(5000).allow('', null),
  }).min(1),
};
