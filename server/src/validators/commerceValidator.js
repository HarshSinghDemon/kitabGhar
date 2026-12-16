import Joi from 'joi';

export const addToCartSchema = {
  body: Joi.object({
    ebookId: Joi.number().integer().positive().required(),
    quantity: Joi.number().integer().min(1).max(20).default(1),
  }),
};

export const updateCartItemSchema = {
  body: Joi.object({
    quantity: Joi.number().integer().min(1).max(20).required(),
  }),
};

export const checkoutSchema = {
  body: Joi.object({
    ebookId: Joi.number().integer().positive().optional(),
    couponCode: Joi.string().trim().max(40).allow('', null),
    paymentMethod: Joi.string()
      .valid('card', 'easypaisa', 'jazzcash', 'upi', 'bank_transfer', 'wallet')
      .default('card'),
    provider: Joi.string().valid('mock_dev', 'razorpay').default('mock_dev'),
    billingName: Joi.string().trim().max(120).allow('', null),
    billingEmail: Joi.string().email().max(120).allow('', null),
  }),
};

export const verifyPaymentSchema = {
  body: Joi.object({
    paymentId: Joi.number().integer().positive().required(),
    provider: Joi.string().valid('mock_dev', 'razorpay').default('mock_dev'),
    providerReference: Joi.string().trim().max(120).allow('', null),
    razorpayOrderId: Joi.string().trim().allow('', null),
    razorpayPaymentId: Joi.string().trim().allow('', null),
    razorpaySignature: Joi.string().trim().allow('', null),
    simulateFailure: Joi.boolean().default(false),
    failureReason: Joi.string().trim().max(255).allow('', null),
  }),
};

export const subscribeSchema = {
  body: Joi.object({
    planId: Joi.number().integer().positive().required(),
    paymentMethod: Joi.string()
      .valid('card', 'easypaisa', 'jazzcash', 'upi', 'bank_transfer', 'wallet')
      .default('card'),
    provider: Joi.string().valid('mock_dev', 'razorpay').default('mock_dev'),
  }),
};

export const refundSchema = {
  body: Joi.object({
    reason: Joi.string().trim().min(3).max(255).required(),
  }),
};

export const newsletterSchema = {
  body: Joi.object({
    email: Joi.string().email().max(120).required(),
  }),
};

export const contactSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    email: Joi.string().email().max(120).required(),
    subject: Joi.string().trim().min(3).max(200).required(),
    message: Joi.string().trim().min(10).max(5000).required(),
  }),
};
