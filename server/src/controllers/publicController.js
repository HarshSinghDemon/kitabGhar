import * as publicService from '../services/publicService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const data = await publicService.subscribeNewsletter(req.body.email);
  res.status(201).json({
    success: true,
    message: data.alreadySubscribed
      ? 'You are already subscribed to KitabGhar updates.'
      : 'Subscribed to KitabGhar editorial updates.',
    data,
  });
});

export const submitContact = asyncHandler(async (req, res) => {
  const record = await publicService.submitContactMessage(req.body);
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our support team has logged your inquiry.',
    data: record,
  });
});
