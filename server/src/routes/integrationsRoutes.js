import { Router } from 'express';
import Joi from 'joi';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validateRequest } from '../middleware/validateRequest.js';
import models from '../models/index.js';
import { getDevEmailOutbox } from '../services/emailAdapter.js';
import { queryExternalLibraryCatalog } from '../services/externalLibraryAdapter.js';
import { getExternalIntegrationsRegistry } from '../services/integrationsService.js';
import { getPartnerBookstoreLinks } from '../services/partnerBookstoreAdapter.js';
import { translateTextWithFallback } from '../services/translationAdapter.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.get('/status', (_req, res) => {
  res.status(200).json({
    success: true,
    data: getExternalIntegrationsRegistry(),
  });
});

router.get('/dev-email-outbox', authenticate, authorizeRoles('admin'), (_req, res) => {
  res.status(200).json({
    success: true,
    data: getDevEmailOutbox(),
  });
});

router.get(
  '/partner-links/:ebookId',
  asyncHandler(async (req, res) => {
    const book = await models.Ebook.findByPk(req.params.ebookId, {
      include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
    });
    if (!book || book.status !== 'published') {
      throw ApiError.notFound('eBook not found');
    }
    res.status(200).json({
      success: true,
      data: getPartnerBookstoreLinks(book),
    });
  })
);

router.post(
  '/translate',
  authenticate,
  validateRequest({
    body: Joi.object({
      text: Joi.string().trim().min(1).max(3000).required(),
      targetLanguage: Joi.string().trim().min(2).max(16).required(),
      sourceLanguage: Joi.string().trim().max(16).default('auto'),
    }),
  }),
  asyncHandler(async (req, res) => {
    const result = await translateTextWithFallback(req.body);
    res.status(200).json({
      success: true,
      data: result,
    });
  })
);

router.get(
  '/external-library/search',
  authenticate,
  authorizeRoles('librarian', 'institutional_admin', 'admin'),
  asyncHandler(async (req, res) => {
    const result = await queryExternalLibraryCatalog(String(req.query.q || ''));
    res.status(200).json({
      success: true,
      data: result,
    });
  })
);

export default router;
