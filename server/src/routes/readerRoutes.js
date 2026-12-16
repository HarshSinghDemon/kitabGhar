import { Router } from 'express';
import * as readerController from '../controllers/readerController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  annotationSchema,
  bookmarkSchema,
  preferencesSchema,
  shelfStatusSchema,
  syncProgressSchema,
} from '../validators/readerValidator.js';

const router = Router();

router.use(authenticate);

router.get('/stats', readerController.getReadingStats);
router.get('/bookmarks', readerController.getAllBookmarks);
router.put('/preferences', validateRequest(preferencesSchema), readerController.updatePreferences);

router.get('/:ebookId/session', readerController.getReaderSession);
router.get('/:ebookId/stream/:format', readerController.streamBook);
router.put('/:ebookId/progress', validateRequest(syncProgressSchema), readerController.syncProgress);
router.patch('/:ebookId/status', validateRequest(shelfStatusSchema), readerController.updateShelfStatus);

router.post('/:ebookId/bookmarks', validateRequest(bookmarkSchema), readerController.addBookmark);
router.delete('/bookmarks/:bookmarkId', readerController.removeBookmark);

router.post('/:ebookId/annotations', validateRequest(annotationSchema), readerController.addAnnotation);
router.patch('/annotations/:annotationId', readerController.editAnnotation);
router.delete('/annotations/:annotationId', readerController.removeAnnotation);

export default router;
