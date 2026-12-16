import { Router } from 'express';
import * as commerceController from '../controllers/commerceController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { refundSchema, verifyPaymentSchema } from '../validators/commerceValidator.js';

const router = Router();
router.use(authenticate);

router.post('/verify', validateRequest(verifyPaymentSchema), commerceController.verifyPayment);
router.get('/billing-history', commerceController.getBillingHistory);
router.post(
  '/:id/refund',
  authorizeRoles('admin'),
  validateRequest(refundSchema),
  commerceController.refundPayment
);

export default router;
