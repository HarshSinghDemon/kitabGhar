import * as adminService from '../services/adminService.js';
import * as bookDiscoveryService from '../services/bookDiscoveryService.js';
import * as bookImportService from '../services/bookImportService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const data = await adminService.getAdminOverview();
  res.status(200).json({ success: true, data });
});

export const getUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers(req.query);
  res.status(200).json({ success: true, data });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRoleOrStatus(req.params.id, req.body, req.user, req);
  res.status(200).json({ success: true, data: user });
});

export const getRolesAndPermissions = asyncHandler(async (_req, res) => {
  const data = await adminService.listRolesAndPermissions();
  res.status(200).json({ success: true, data });
});

export const createRole = asyncHandler(async (req, res) => {
  const role = await adminService.createRole(req.body);
  res.status(201).json({ success: true, data: role });
});

export const updateRolePermissions = asyncHandler(async (req, res) => {
  const role = await adminService.updateRolePermissions(req.params.id, req.body.permissionIds, req.user, req);
  res.status(200).json({ success: true, data: role });
});

export const getBooks = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminBooks(req.query);
  res.status(200).json({ success: true, data });
});

export const getAuthors = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminAuthors(req.query);
  res.status(200).json({ success: true, data });
});

export const saveAuthor = asyncHandler(async (req, res) => {
  const data = await adminService.createOrUpdateAuthor(req.params.id || null, req.body);
  res.status(req.params.id ? 200 : 201).json({ success: true, data });
});

export const getPublishers = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminPublishers(req.query);
  res.status(200).json({ success: true, data });
});

export const savePublisher = asyncHandler(async (req, res) => {
  const data = await adminService.createOrUpdatePublisher(req.params.id || null, req.body);
  res.status(req.params.id ? 200 : 201).json({ success: true, data });
});

export const saveCategory = asyncHandler(async (req, res) => {
  const data = await adminService.createOrUpdateCategory(req.params.id || null, req.body);
  res.status(req.params.id ? 200 : 201).json({ success: true, data });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await adminService.deleteCategory(req.params.id);
  res.status(200).json({ success: true, message: 'Category deleted' });
});

export const getOrders = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminOrders(req.query);
  res.status(200).json({ success: true, data });
});

export const getPayments = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminPayments(req.query);
  res.status(200).json({ success: true, data });
});

export const getSubscriptions = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminSubscriptions(req.query);
  res.status(200).json({ success: true, data });
});

export const getReviews = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminReviews(req.query);
  res.status(200).json({ success: true, data });
});

export const moderateReview = asyncHandler(async (req, res) => {
  const review = await adminService.moderateReview(req.params.id, req.body.moderationStatus, req.user, req);
  res.status(200).json({ success: true, data: review });
});

export const resolveReviewReport = asyncHandler(async (req, res) => {
  const report = await adminService.resolveReviewReport(req.params.id, req.body.status, req.user);
  res.status(200).json({ success: true, data: report });
});

export const getAnalytics = asyncHandler(async (_req, res) => {
  const data = await adminService.getAdvancedAnalytics();
  res.status(200).json({ success: true, data });
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const data = await adminService.listAuditLogs(req.query);
  res.status(200).json({ success: true, data });
});

export const getSettings = asyncHandler(async (_req, res) => {
  const data = await adminService.listSystemSettings();
  res.status(200).json({ success: true, data });
});

export const updateSetting = asyncHandler(async (req, res) => {
  const data = await adminService.upsertSystemSetting(req.body, req.user);
  res.status(200).json({ success: true, data });
});

export const broadcastAnnouncement = asyncHandler(async (req, res) => {
  const data = await adminService.broadcastAnnouncement(req.body, req.user, req);
  res.status(201).json({ success: true, data });
});

export const searchExternalDiscovery = asyncHandler(async (req, res) => {
  const data = await bookDiscoveryService.discoverExternalBooks(req.query);
  res.status(200).json({ success: true, data });
});

export const importExternalBook = asyncHandler(async (req, res) => {
  const result = await bookImportService.importSingleNormalizedBook(req.body.book, req.user.sub);
  res.status(result.status === 'imported' ? 201 : 200).json({ success: true, data: result });
});

export const batchImportExternalBooks = asyncHandler(async (req, res) => {
  const batch = await bookImportService.enqueueBatchImport({
    items: req.body.items,
    provider: req.body.provider || 'all',
    userId: req.user.sub,
  });
  res.status(202).json({ success: true, data: batch });
});

export const listDiscoveryBatches = asyncHandler(async (_req, res) => {
  const batches = await bookImportService.listRecentImportBatches(15);
  res.status(200).json({ success: true, data: batches });
});

export const getDiscoveryBatchStatus = asyncHandler(async (req, res) => {
  const batch = await bookImportService.getBatchStatus(req.params.batchId);
  if (!batch) {
    return res.status(404).json({ success: false, error: { message: 'Import batch not found' } });
  }
  return res.status(200).json({ success: true, data: batch });
});

export const retryDiscoveryBatch = asyncHandler(async (req, res) => {
  const batch = await bookImportService.retryFailedBatchItems(req.params.batchId, req.user.sub);
  if (!batch) {
    return res.status(404).json({ success: false, error: { message: 'Import batch not found' } });
  }
  return res.status(202).json({ success: true, data: batch });
});
