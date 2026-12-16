import * as reviewService from '../services/reviewService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listBookReviews = asyncHandler(async (req, res) => {
  const data = await reviewService.listBookReviews(req.params.ebookId);
  res.status(200).json({ success: true, data });
});

export const submitBookReview = asyncHandler(async (req, res) => {
  const review = await reviewService.submitBookReview(req.params.ebookId, req.user.sub, req.body, req);
  res.status(201).json({ success: true, data: review });
});

export const reportReview = asyncHandler(async (req, res) => {
  const report = await reviewService.reportReview(req.params.id, req.user.sub, req.body.reason);
  res.status(201).json({ success: true, data: report });
});
