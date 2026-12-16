import { Router } from 'express';
import * as commerceController from '../controllers/commerceController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();
router.use(authenticate);

router.get('/', commerceController.getWishlist);
router.post('/:ebookId', commerceController.addToWishlist);
router.delete('/:ebookId', commerceController.removeFromWishlist);

export default router;
