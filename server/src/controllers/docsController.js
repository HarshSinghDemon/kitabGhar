import * as docsService from '../services/docsService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listDocs = asyncHandler(async (_req, res) => {
  const docs = docsService.listProjectDocuments();
  res.status(200).json({ success: true, data: docs });
});

export const getDocContent = asyncHandler(async (req, res) => {
  const doc = docsService.readProjectDocument(req.query.path);
  if (String(req.query.download || 'false') === 'true') {
    const contentType =
      doc.extension === 'svg'
        ? 'image/svg+xml'
        : doc.extension === 'md'
          ? 'text/markdown; charset=utf-8'
          : 'text/plain; charset=utf-8';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.name}"`);
    return res.status(200).send(doc.content);
  }
  return res.status(200).json({ success: true, data: doc });
});
