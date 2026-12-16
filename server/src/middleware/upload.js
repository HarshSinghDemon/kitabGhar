import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const ebookDir = path.join(env.uploads.dir, 'ebooks');
const coverDir = path.join(env.uploads.dir, 'covers');
const importDir = path.join(env.uploads.dir, 'imports');
const supportDir = path.join(env.uploads.dir, 'support');

for (const dir of [ebookDir, coverDir, importDir, supportDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const EBOOK_EXTENSIONS = new Set(['.pdf', '.epub', '.mobi']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
const SUPPORT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.txt', '.log']);

function createStorage(targetDir) {
  return multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, targetDir);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });
}

export const uploadEbookFilesMiddleware = multer({
  storage: createStorage(ebookDir),
  limits: {
    fileSize: env.uploads.maxFileSizeMb * 1024 * 1024,
    files: 5,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!EBOOK_EXTENSIONS.has(ext)) {
      return cb(ApiError.badRequest(`Unsupported eBook format "${ext}". Allowed: PDF, EPUB, MOBI.`));
    }
    return cb(null, true);
  },
});

export const uploadCoverMiddleware = multer({
  storage: createStorage(coverDir),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext)) {
      return cb(ApiError.badRequest('Unsupported cover format. Allowed: JPG, PNG, WEBP, SVG.'));
    }
    return cb(null, true);
  },
});

export const uploadCsvMiddleware = multer({
  storage: createStorage(importDir),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.csv') {
      return cb(ApiError.badRequest('Only .csv files are accepted for bulk import.'));
    }
    return cb(null, true);
  },
});

export const uploadSupportAttachmentMiddleware = multer({
  storage: createStorage(supportDir),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!SUPPORT_EXTENSIONS.has(ext)) {
      return cb(ApiError.badRequest('Permitted attachment formats: JPG, PNG, WEBP, PDF, TXT, LOG.'));
    }
    return cb(null, true);
  },
});
