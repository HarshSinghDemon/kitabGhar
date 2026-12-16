import { Router } from 'express';
import * as sharingController from '../controllers/sharingController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createShareSchema, discussionSchema } from '../validators/readerValidator.js';

const router = Router();

router.get('/shared/:token', optionalAuthenticate, sharingController.resolveShare);
router.get('/books/:ebookId/discussions', optionalAuthenticate, sharingController.listDiscussions);

router.use(authenticate);
router.get('/my-shares', sharingController.getMyShares);
router.post('/books/:ebookId', validateRequest(createShareSchema), sharingController.createShare);
router.delete('/:shareId', sharingController.revokeShare);
router.post('/books/:ebookId/discussions', validateRequest(discussionSchema), sharingController.postDiscussion);

export default router;
