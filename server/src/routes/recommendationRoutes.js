import { Router } from 'express';
import * as recommendationController from '../controllers/recommendationController.js';
import { optionalAuthenticate } from '../middleware/authenticate.js';

const router = Router();

router.get('/me', optionalAuthenticate, recommendationController.getMyRecommendations);
router.get('/similar/:ebookId', recommendationController.getSimilarBooks);

export default router;
