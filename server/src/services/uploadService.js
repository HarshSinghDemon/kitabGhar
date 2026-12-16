import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { slugify, uniqueSlug } from '../utils/slugify.js';
import { assertBookManagementPermission } from './bookService.js';

function computeSha256(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(data).digest('hex');
}

export async function attachEbookFiles(bookId, uploadedFiles, isSample, actor, req = null) {
  if (!uploadedFiles || uploadedFiles.length === 0) {
    throw ApiError.badRequest('At least one PDF, EPUB, or MOBI file is required');
  }

  await assertBookManagementPermission(bookId, actor);
  const results = [];

  for (const file of uploadedFiles) {
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const relativePath = path.relative(env.uploads.dir, file.path).replace(/\\/g, '/');
    const checksumSha256 = computeSha256(file.path);

    const [record, created] = await models.EbookFile.findOrCreate({
      where: {
        ebookId: bookId,
        format: ext,
        isSample: Boolean(isSample),
      },
      defaults: {
        storagePath: relativePath,
        fileSizeBytes: file.size,
        checksumSha256,
        uploadedByUserId: actor.sub,
      },
    });

    if (!created) {
      await record.update({
        storagePath: relativePath,
        fileSizeBytes: file.size,
        checksumSha256,
        uploadedByUserId: actor.sub,
      });
    }

    results.push(record);
  }

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.upload_files',
    entityType: 'ebook',
    entityId: bookId,
    req,
    details: { formats: results.map((r) => r.format), isSample: Boolean(isSample) },
  });

  return results;
}

export async function attachCoverImage(bookId, file, actor, req = null) {
  if (!file) {
    throw ApiError.badRequest('Cover image file is required');
  }

  const book = await assertBookManagementPermission(bookId, actor);
  const relativePath = path.relative(env.uploads.dir, file.path).replace(/\\/g, '/');
  const coverUrl = `/api/v1/books/${book.id}/cover?file=${encodeURIComponent(path.basename(relativePath))}`;

  await book.update({ coverImageUrl: coverUrl });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.upload_cover',
    entityType: 'ebook',
    entityId: book.id,
    req,
  });

  return { coverImageUrl: coverUrl, book };
}

export async function importBooksFromCsv(file, actor, req = null) {
  if (!file) {
    throw ApiError.badRequest('CSV file is required');
  }

  const rawCsv = fs.readFileSync(file.path, 'utf8');
  let records;
  try {
    records = parse(rawCsv, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch (err) {
    throw ApiError.badRequest(`Invalid CSV format: ${err.message}`);
  }

  if (records.length === 0) {
    throw ApiError.badRequest('CSV file contains no data rows');
  }

  let fixedAuthorId = null;
  let fixedPublisherId = null;
  if (actor.role === 'author') {
    const author = await models.Author.findOne({ where: { userId: actor.sub } });
    if (!author) throw ApiError.badRequest('Author profile missing');
    fixedAuthorId = author.id;
  } else if (actor.role === 'publisher') {
    const pub = await models.Publisher.findOne({ where: { userId: actor.sub } });
    if (!pub) throw ApiError.badRequest('Publisher profile missing');
    fixedPublisherId = pub.id;
  }

  const imported = [];
  const errors = [];

  for (let i = 0; i < records.length; i += 1) {
    const row = records[i];
    const rowNum = i + 2;

    if (!row.title || !row.category) {
      errors.push({ row: rowNum, message: 'Missing required "title" or "category" column' });
      continue;
    }

    try {
      const createdBook = await sequelize.transaction(async (t) => {
        const catSlug = slugify(row.category);
        const [category] = await models.Category.findOrCreate({
          where: { slug: catSlug },
          defaults: { name: row.category, slug: catSlug },
          transaction: t,
        });

        let authorId = fixedAuthorId;
        if (!authorId) {
          const authorName = row.author || 'Staff Contributor';
          const [author] = await models.Author.findOrCreate({
            where: { penName: authorName },
            defaults: { penName: authorName, verified: false },
            transaction: t,
          });
          authorId = author.id;
        }

        const price = Number.parseFloat(row.price || '0') || 0;
        const status = ['draft', 'published', 'archived'].includes((row.status || '').toLowerCase())
          ? row.status.toLowerCase()
          : 'draft';

        return models.Ebook.create(
          {
            title: row.title,
            slug: uniqueSlug(row.title),
            subtitle: row.subtitle || null,
            isbn: row.isbn || null,
            genre: row.genre || null,
            summary: row.summary || null,
            description: row.description || null,
            language: row.language || 'English',
            edition: row.edition || null,
            price,
            categoryId: category.id,
            authorId,
            publisherId: fixedPublisherId,
            status,
            publishedAt: status === 'published' ? new Date() : null,
          },
          { transaction: t }
        );
      });
      imported.push(createdBook);
    } catch (err) {
      errors.push({ row: rowNum, message: err.message });
    }
  }

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'ebook.bulk_csv_import',
    entityType: 'ebook',
    req,
    details: { importedCount: imported.length, errorCount: errors.length },
  });

  return {
    importedCount: imported.length,
    errorCount: errors.length,
    imported,
    errors,
  };
}
