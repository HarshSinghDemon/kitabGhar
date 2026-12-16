import * as uploadService from '../services/uploadService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const uploadBookFiles = asyncHandler(async (req, res) => {
  const isSample = String(req.body?.isSample || 'false').toLowerCase() === 'true';
  const files = await uploadService.attachEbookFiles(
    req.params.ebookId,
    req.files,
    isSample,
    req.user,
    req
  );
  res.status(201).json({ success: true, data: files });
});

export const uploadBookCover = asyncHandler(async (req, res) => {
  const result = await uploadService.attachCoverImage(req.params.ebookId, req.file, req.user, req);
  res.status(200).json({ success: true, data: result });
});

export const bulkImportCsv = asyncHandler(async (req, res) => {
  const result = await uploadService.importBooksFromCsv(req.file, req.user, req);
  res.status(201).json({ success: true, data: result });
});
