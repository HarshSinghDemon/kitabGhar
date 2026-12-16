import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createReviewSchema, reportReviewSchema } from '../validators/catalogValidator.js';

const router = Router();

router.get('/book/:ebookId', reviewController.listBookReviews);
router.post('/book/:ebookId', authenticate, validateRequest(createReviewSchema), reviewController.submitBookReview);
router.post('/:id/report', authenticate, validateRequest(reportReviewSchema), reviewController.reportReview);

export default router;
