import * as recommendationService from '../services/recommendationService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMyRecommendations = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 8));
  const data = await recommendationService.getPersonalizedRecommendations(req.user?.sub || null, limit);
  res.status(200).json({ success: true, data });
});

export const getSimilarBooks = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));
  const data = await recommendationService.getSimilarBooks(req.params.ebookId, limit);
  res.status(200).json({ success: true, data });
});
