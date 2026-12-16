import * as sharingService from '../services/sharingService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createShare = asyncHandler(async (req, res) => {
  const data = await sharingService.createBookShare(req.params.ebookId, req.user, req.body, req);
  res.status(201).json({ success: true, data });
});

export const getMyShares = asyncHandler(async (req, res) => {
  const shares = await sharingService.listMyShares(req.user.sub);
  res.status(200).json({ success: true, data: shares });
});

export const revokeShare = asyncHandler(async (req, res) => {
  const share = await sharingService.revokeShare(req.params.shareId, req.user.sub, req);
  res.status(200).json({ success: true, data: share });
});

export const resolveShare = asyncHandler(async (req, res) => {
  const data = await sharingService.resolveSharedBook(req.params.token, req.user || null);
  res.status(200).json({ success: true, data });
});

export const listDiscussions = asyncHandler(async (req, res) => {
  const items = await sharingService.listDiscussions(req.params.ebookId);
  res.status(200).json({ success: true, data: items });
});

export const postDiscussion = asyncHandler(async (req, res) => {
  const item = await sharingService.postDiscussion(req.params.ebookId, req.user, req.body);
  res.status(201).json({ success: true, data: item });
});
