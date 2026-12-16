import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import * as docsController from '../controllers/docsController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  broadcastAnnouncementSchema,
  createRoleSchema,
  discoveryBatchImportSchema,
  discoveryImportSchema,
  discoverySearchSchema,
  moderateReviewSchema,
  resolveReviewReportSchema,
  saveAuthorSchema,
  saveCategorySchema,
  savePublisherSchema,
  updateRolePermissionsSchema,
  updateSettingSchema,
  updateUserSchema,
} from '../validators/adminValidator.js';

const router = Router();

// Platform administration is strictly restricted to platform 'admin' role.
// Institutional library operations belong to /api/v1/library for librarians and institutional_admin.
router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', adminController.getOverview);

router.get('/users', adminController.getUsers);
router.patch('/users/:id', validateRequest(updateUserSchema), adminController.updateUser);

router.get('/roles', adminController.getRolesAndPermissions);
router.post('/roles', validateRequest(createRoleSchema), adminController.createRole);
router.put('/roles/:id/permissions', validateRequest(updateRolePermissionsSchema), adminController.updateRolePermissions);

router.get('/books', adminController.getBooks);

router.get('/authors', adminController.getAuthors);
router.post('/authors', validateRequest(saveAuthorSchema), adminController.saveAuthor);
router.patch('/authors/:id', validateRequest(saveAuthorSchema), adminController.saveAuthor);

router.get('/publishers', adminController.getPublishers);
router.post('/publishers', validateRequest(savePublisherSchema), adminController.savePublisher);
router.patch('/publishers/:id', validateRequest(savePublisherSchema), adminController.savePublisher);

router.post('/categories', validateRequest(saveCategorySchema), adminController.saveCategory);
router.put('/categories/:id', validateRequest(saveCategorySchema), adminController.saveCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/orders', adminController.getOrders);
router.get('/payments', adminController.getPayments);
router.get('/subscriptions', adminController.getSubscriptions);

router.get('/reviews', adminController.getReviews);
router.patch('/reviews/:id/moderate', validateRequest(moderateReviewSchema), adminController.moderateReview);
router.patch('/review-reports/:id', validateRequest(resolveReviewReportSchema), adminController.resolveReviewReport);

router.get('/analytics', adminController.getAnalytics);
router.get('/audit-logs', adminController.getAuditLogs);
router.get('/settings', adminController.getSettings);
router.put('/settings', validateRequest(updateSettingSchema), adminController.updateSetting);
router.post('/announcements', validateRequest(broadcastAnnouncementSchema), adminController.broadcastAnnouncement);

router.get('/docs', docsController.listDocs);
router.get('/docs/content', docsController.getDocContent);

router.get('/discovery/search', validateRequest(discoverySearchSchema), adminController.searchExternalDiscovery);
router.post('/discovery/import', validateRequest(discoveryImportSchema), adminController.importExternalBook);
router.post('/discovery/batch-import', validateRequest(discoveryBatchImportSchema), adminController.batchImportExternalBooks);
router.get('/discovery/batches', adminController.listDiscoveryBatches);
router.get('/discovery/batches/:batchId', adminController.getDiscoveryBatchStatus);
router.post('/discovery/batches/:batchId/retry', adminController.retryDiscoveryBatch);

export default router;
