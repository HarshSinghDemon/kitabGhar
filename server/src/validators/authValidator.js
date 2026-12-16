import Joi from 'joi';

export const registerSchema = {
  body: Joi.object({
    username: Joi.string().alphanum().min(3).max(50).required(),
    email: Joi.string().email().max(120).required(),
    password: Joi.string().min(8).max(128).required(),
    firstName: Joi.string().trim().min(1).max(60).required(),
    lastName: Joi.string().trim().min(1).max(60).required(),
    role: Joi.string().valid('customer', 'author', 'publisher', 'educator').default('customer'),
    penName: Joi.string().trim().max(120).allow('', null),
    publisherName: Joi.string().trim().max(150).allow('', null),
  }),
};

export const loginSchema = {
  body: Joi.object({
    usernameOrEmail: Joi.string().trim().min(3).max(120).required(),
    password: Joi.string().min(1).max(128).required(),
  }),
};

export const verifyEmailSchema = {
  body: Joi.object({
    token: Joi.string().trim().min(16).required(),
  }),
};

export const forgotPasswordSchema = {
  body: Joi.object({
    email: Joi.string().email().max(120).required(),
  }),
};

export const resetPasswordSchema = {
  body: Joi.object({
    token: Joi.string().trim().min(16).required(),
    newPassword: Joi.string().min(8).max(128).required(),
  }),
};
