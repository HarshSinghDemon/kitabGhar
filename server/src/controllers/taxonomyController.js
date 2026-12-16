import * as taxonomyService from '../services/taxonomyService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getCategories = asyncHandler(async (_req, res) => {
  const data = await taxonomyService.listCategories();
  res.status(200).json({ success: true, data });
});

export const getAuthors = asyncHandler(async (_req, res) => {
  const data = await taxonomyService.listAuthors();
  res.status(200).json({ success: true, data });
});

export const getAuthorDetail = asyncHandler(async (req, res) => {
  const data = await taxonomyService.getAuthorDetail(req.params.id);
  res.status(200).json({ success: true, data });
});

export const getAuthorDashboard = asyncHandler(async (req, res) => {
  const data = await taxonomyService.getAuthorDashboard(req.user.sub);
  res.status(200).json({ success: true, data });
});

export const updateAuthorProfile = asyncHandler(async (req, res) => {
  const data = await taxonomyService.updateAuthorProfile(req.user.sub, req.body);
  res.status(200).json({ success: true, data });
});

export const getPublishers = asyncHandler(async (_req, res) => {
  const data = await taxonomyService.listPublishers();
  res.status(200).json({ success: true, data });
});

export const getPublisherDetail = asyncHandler(async (req, res) => {
  const data = await taxonomyService.getPublisherDetail(req.params.id);
  res.status(200).json({ success: true, data });
});

export const getPublisherDashboard = asyncHandler(async (req, res) => {
  const data = await taxonomyService.getPublisherDashboard(req.user.sub);
  res.status(200).json({ success: true, data });
});

export const updatePublisherProfile = asyncHandler(async (req, res) => {
  const data = await taxonomyService.updatePublisherProfile(req.user.sub, req.body);
  res.status(200).json({ success: true, data });
});
