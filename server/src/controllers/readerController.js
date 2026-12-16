import * as readerService from '../services/readerService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getReaderSession = asyncHandler(async (req, res) => {
  const data = await readerService.getReaderSession(req.params.ebookId, req.user);
  res.status(200).json({ success: true, data });
});

export const streamBook = asyncHandler(async (req, res) => {
  const { absolutePath, contentType, filename } = await readerService.resolveReaderStream(
    req.params.ebookId,
    req.params.format,
    req.user
  );
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(absolutePath);
});

export const syncProgress = asyncHandler(async (req, res) => {
  const data = await readerService.syncReadingProgress(req.params.ebookId, req.user, req.body);
  res.status(data.conflict ? 409 : 200).json({ success: !data.conflict, data });
});

export const updateShelfStatus = asyncHandler(async (req, res) => {
  const entry = await readerService.updateShelfStatus(req.params.ebookId, req.user, req.body.readingStatus);
  res.status(200).json({ success: true, data: entry });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const prefs = await readerService.updateReadingPreferences(req.user.sub, req.body);
  res.status(200).json({ success: true, data: prefs });
});

export const addBookmark = asyncHandler(async (req, res) => {
  const bm = await readerService.createBookmark(req.params.ebookId, req.user, req.body);
  res.status(201).json({ success: true, data: bm });
});

export const removeBookmark = asyncHandler(async (req, res) => {
  await readerService.deleteBookmark(req.params.bookmarkId, req.user.sub);
  res.status(200).json({ success: true, message: 'Bookmark deleted' });
});

export const addAnnotation = asyncHandler(async (req, res) => {
  const ann = await readerService.createAnnotation(req.params.ebookId, req.user, req.body);
  res.status(201).json({ success: true, data: ann });
});

export const editAnnotation = asyncHandler(async (req, res) => {
  const ann = await readerService.updateAnnotation(req.params.annotationId, req.user.sub, req.body);
  res.status(200).json({ success: true, data: ann });
});

export const removeAnnotation = asyncHandler(async (req, res) => {
  await readerService.deleteAnnotation(req.params.annotationId, req.user.sub);
  res.status(200).json({ success: true, message: 'Annotation deleted' });
});

export const getReadingStats = asyncHandler(async (req, res) => {
  const stats = await readerService.getReadingStats(req.user.sub);
  res.status(200).json({ success: true, data: stats });
});

export const getAllBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await readerService.listUserBookmarks(req.user.sub);
  res.status(200).json({ success: true, data: bookmarks });
});
