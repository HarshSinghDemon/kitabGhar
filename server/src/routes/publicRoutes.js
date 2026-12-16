import { Router } from 'express';
import * as publicController from '../controllers/publicController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { contactSchema, newsletterSchema } from '../validators/commerceValidator.js';

const router = Router();

router.post('/newsletter', validateRequest(newsletterSchema), publicController.subscribeNewsletter);
router.post('/contact', validateRequest(contactSchema), publicController.submitContact);

export default router;
