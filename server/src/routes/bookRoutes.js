import { Router } from 'express';
import * as bookController from '../controllers/bookController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createBookSchema,
  listBooksSchema,
  updateBookSchema,
  updateBookStatusSchema,
} from '../validators/catalogValidator.js';

const router = Router();

router.get('/homepage', bookController.getHomepage);
router.get('/search', optionalAuthenticate, validateRequest(listBooksSchema), bookController.searchBooks);
router.get('/autocomplete', bookController.autocomplete);
router.get('/search-history', authenticate, bookController.searchHistory);
router.get('/', optionalAuthenticate, validateRequest(listBooksSchema), bookController.listBooks);
router.get('/:id/cover', bookController.streamCover);
router.get('/:id/file', optionalAuthenticate, bookController.streamBookFile);
router.get('/:id/preview', optionalAuthenticate, bookController.previewBook);
router.get('/:id/download/:format', authenticate, bookController.downloadBook);
router.get('/:idOrSlug', optionalAuthenticate, bookController.getBookDetail);

router.post(
  '/',
  authenticate,
  authorizeRoles('author', 'publisher', 'admin'),
  validateRequest(createBookSchema),
  bookController.createBook
);
router.put(
  '/:id',
  authenticate,
  authorizeRoles('author', 'publisher', 'admin'),
  validateRequest(updateBookSchema),
  bookController.updateBook
);
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('author', 'publisher', 'admin'),
  validateRequest(updateBookStatusSchema),
  bookController.updateBookStatus
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('author', 'publisher', 'admin'),
  bookController.deleteBook
);

export default router;
