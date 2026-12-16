import { Router } from 'express';
import * as commerceController from '../controllers/commerceController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { subscribeSchema } from '../validators/commerceValidator.js';

const router = Router();

router.get('/plans', commerceController.listPlans);
router.get('/me', authenticate, commerceController.getMySubscriptions);
router.post('/subscribe', authenticate, validateRequest(subscribeSchema), commerceController.subscribe);
router.post('/:id/cancel', authenticate, commerceController.cancelSubscription);
router.post('/:id/renew', authenticate, commerceController.renewSubscription);

export default router;
