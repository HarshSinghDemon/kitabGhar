import { Router } from 'express';
import * as taxonomyController from '../controllers/taxonomyController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.get('/', taxonomyController.getPublishers);
router.get('/me/dashboard', authenticate, authorizeRoles('publisher', 'admin'), taxonomyController.getPublisherDashboard);
router.put('/me/profile', authenticate, authorizeRoles('publisher'), taxonomyController.updatePublisherProfile);
router.get('/:id', taxonomyController.getPublisherDetail);

export default router;
