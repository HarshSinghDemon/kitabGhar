import Joi from 'joi';

export const updateProfileSchema = {
  body: Joi.object({
    firstName: Joi.string().trim().min(1).max(60),
    lastName: Joi.string().trim().min(1).max(60),
    dob: Joi.date().iso().allow(null, ''),
    gender: Joi.string().valid('M', 'F', 'O', 'N').allow(null, ''),
    phoneNumber: Joi.string().trim().max(20).allow(null, ''),
    addressLine: Joi.string().trim().max(255).allow(null, ''),
    city: Joi.string().trim().max(80).allow(null, ''),
    state: Joi.string().trim().max(80).allow(null, ''),
    zipCode: Joi.string().trim().max(20).allow(null, ''),
    country: Joi.string().trim().max(80).allow(null, ''),
    readingPreferences: Joi.object().unknown(true).allow(null),
  }).min(1),
};

export const changePasswordSchema = {
  body: Joi.object({
    currentPassword: Joi.string().min(1).max(128).required(),
    newPassword: Joi.string().min(8).max(128).required(),
  }),
};
