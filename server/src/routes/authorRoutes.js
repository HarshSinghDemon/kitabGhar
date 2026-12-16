import { Router } from 'express';
import * as taxonomyController from '../controllers/taxonomyController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';

const router = Router();

router.get('/', taxonomyController.getAuthors);
router.get('/me/dashboard', authenticate, authorizeRoles('author', 'admin'), taxonomyController.getAuthorDashboard);
router.put('/me/profile', authenticate, authorizeRoles('author'), taxonomyController.updateAuthorProfile);
router.get('/:id', taxonomyController.getAuthorDetail);

export default router;
