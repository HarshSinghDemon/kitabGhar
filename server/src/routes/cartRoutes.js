import { Router } from 'express';
import * as commerceController from '../controllers/commerceController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { addToCartSchema, updateCartItemSchema } from '../validators/commerceValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', commerceController.getCart);
router.post('/', validateRequest(addToCartSchema), commerceController.addToCart);
router.patch('/:ebookId', validateRequest(updateCartItemSchema), commerceController.updateCartItem);
router.delete('/:ebookId', commerceController.removeCartItem);
router.delete('/', commerceController.clearCart);

export default router;
