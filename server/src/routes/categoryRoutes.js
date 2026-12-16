import { Router } from 'express';
import * as taxonomyController from '../controllers/taxonomyController.js';

const router = Router();

router.get('/', taxonomyController.getCategories);

export default router;
