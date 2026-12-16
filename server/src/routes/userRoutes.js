import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/userValidator.js';

const router = Router();

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.put('/change-password', validateRequest(changePasswordSchema), userController.changePassword);
router.get('/dashboard', userController.getDashboard);
router.get('/library', userController.getLibrary);
router.get('/reading-history', userController.getReadingHistory);
router.get('/notifications', userController.getNotifications);
router.get('/notifications/preferences', userController.getNotificationPreferences);
router.put('/notifications/preferences', userController.updateNotificationPreferences);
router.patch('/notifications/read-all', userController.readAllNotifications);
router.patch('/notifications/:id/read', userController.readNotification);
router.delete('/notifications/:id', userController.deleteNotification);
router.get('/reviews', userController.getMyReviews);

export default router;
