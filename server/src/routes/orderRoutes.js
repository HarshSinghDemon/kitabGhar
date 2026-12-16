import { Router } from 'express';
import * as commerceController from '../controllers/commerceController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { checkoutSchema } from '../validators/commerceValidator.js';

const router = Router();
router.use(authenticate);

router.post('/checkout', validateRequest(checkoutSchema), commerceController.checkout);
router.get('/', commerceController.listOrders);
router.get('/:id', commerceController.getOrder);
router.get('/:id/invoice', commerceController.getOrderInvoice);

export default router;
