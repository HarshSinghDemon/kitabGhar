import { Router } from 'express';
import * as uploadController from '../controllers/uploadController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import {
  uploadCoverMiddleware,
  uploadCsvMiddleware,
  uploadEbookFilesMiddleware,
} from '../middleware/upload.js';

const router = Router();

router.use(authenticate, authorizeRoles('author', 'publisher', 'admin'));

router.post(
  '/books/:ebookId/files',
  uploadEbookFilesMiddleware.array('files', 5),
  uploadController.uploadBookFiles
);
router.post(
  '/books/:ebookId/cover',
  uploadCoverMiddleware.single('cover'),
  uploadController.uploadBookCover
);
router.post(
  '/bulk-csv',
  uploadCsvMiddleware.single('file'),
  uploadController.bulkImportCsv
);

export default router;
