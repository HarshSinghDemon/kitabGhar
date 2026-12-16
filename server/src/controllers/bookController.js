import fs from 'node:fs';
import path from 'node:path';
import env from '../config/env.js';
import * as bookService from '../services/bookService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getHomepage = asyncHandler(async (_req, res) => {
  const data = await bookService.getHomepageShowcase();
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  res.status(200).json({ success: true, data });
});

export const listBooks = asyncHandler(async (req, res) => {
  const data = await bookService.queryBooks(req.query, req.user?.sub || null, false);
  res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  res.status(200).json({ success: true, data });
});

export const searchBooks = asyncHandler(async (req, res) => {
  const data = await bookService.queryBooks(req.query, req.user?.sub || null, true);
  res.status(200).json({
    success: true,
    data: {
      ...data,
      query: req.query.q || '',
      emptyMessage: data.books.length === 0 ? 'No Results Found' : null,
    },
  });
});

export const autocomplete = asyncHandler(async (req, res) => {
  const data = await bookService.autocompleteSearch(req.query.q);
  res.status(200).json({ success: true, data });
});

export const searchHistory = asyncHandler(async (req, res) => {
  const data = await bookService.getUserSearchHistory(req.user.sub);
  res.status(200).json({ success: true, data });
});

export const getBookDetail = asyncHandler(async (req, res) => {
  const data = await bookService.getBookDetail(req.params.idOrSlug, req.user || null);
  res.status(200).json({ success: true, data });
});

export const createBook = asyncHandler(async (req, res) => {
  const book = await bookService.createBook(req.body, req.user, req);
  res.status(201).json({ success: true, data: book });
});

export const updateBook = asyncHandler(async (req, res) => {
  const book = await bookService.updateBook(req.params.id, req.body, req.user, req);
  res.status(200).json({ success: true, data: book });
});

export const updateBookStatus = asyncHandler(async (req, res) => {
  const book = await bookService.updateBookStatus(req.params.id, req.body.status, req.user, req);
  res.status(200).json({ success: true, data: book });
});

export const deleteBook = asyncHandler(async (req, res) => {
  await bookService.deleteBook(req.params.id, req.user, req);
  res.status(200).json({ success: true, message: 'Book archived successfully' });
});

export const streamCover = asyncHandler(async (req, res) => {
  const filename = path.basename(String(req.query.file || ''));
  if (!filename) {
    throw ApiError.badRequest('Cover filename missing');
  }
  const coverDir = path.resolve(env.uploads.dir, 'covers');
  const fullPath = path.resolve(coverDir, filename);
  if (!fullPath.startsWith(`${coverDir}${path.sep}`) || !fs.existsSync(fullPath)) {
    throw ApiError.notFound('Cover image not found');
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (filename.toLowerCase().endsWith('.svg')) {
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  }
  res.sendFile(fullPath);
});

export const streamBookFile = asyncHandler(async (req, res) => {
  const format = req.query.format
    ? String(req.query.format).toLowerCase().replace(/[^a-z0-9]/g, '')
    : null;
  const { book, fileRecord, absolutePath } = await bookService.resolveBookFileForStreaming(
    req.params.id,
    format,
    false,
    req.user || null,
    true
  );
  const resolvedFmt = fileRecord.format || format || 'epub';
  const contentType =
    resolvedFmt === 'pdf'
      ? 'application/pdf'
      : resolvedFmt === 'epub'
        ? 'application/epub+zip'
        : 'application/octet-stream';
  const safeSlug = String(book.slug || book.id).replace(/[^a-zA-Z0-9._-]/g, '-');
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `inline; filename="${safeSlug}.${resolvedFmt}"`);
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(absolutePath);
});

export const previewBook = asyncHandler(async (req, res) => {
  const format = String(req.query.format || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
  const { book, absolutePath } = await bookService.resolveBookFileForStreaming(
    req.params.id,
    format,
    true,
    req.user || null
  );
  const safeSlug = String(book.slug || book.id).replace(/[^a-zA-Z0-9._-]/g, '-');
  res.download(absolutePath, `${safeSlug}-sample.${format}`);
});

export const downloadBook = asyncHandler(async (req, res) => {
  const format = String(req.params.format || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
  const { book, absolutePath } = await bookService.resolveBookFileForStreaming(
    req.params.id,
    format,
    false,
    req.user
  );
  const safeSlug = String(book.slug || book.id).replace(/[^a-zA-Z0-9._-]/g, '-');
  res.download(absolutePath, `${safeSlug}.${format}`);
});
