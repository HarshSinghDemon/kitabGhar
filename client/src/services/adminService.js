import apiClient from './apiClient.js';

export async function fetchAdminOverview() {
  const res = await apiClient.get('/admin/overview');
  return res.data.data;
}

export async function fetchAdminUsers(params = {}) {
  const res = await apiClient.get('/admin/users', { params });
  return res.data.data;
}

export async function updateAdminUser(id, payload) {
  const res = await apiClient.patch(`/admin/users/${id}`, payload);
  return res.data.data;
}

export async function fetchRolesAndPermissions() {
  const res = await apiClient.get('/admin/roles');
  return res.data.data;
}

export async function createRole(payload) {
  const res = await apiClient.post('/admin/roles', payload);
  return res.data.data;
}

export async function updateRolePermissions(roleId, permissionIds) {
  const res = await apiClient.put(`/admin/roles/${roleId}/permissions`, { permissionIds });
  return res.data.data;
}

export async function fetchAdminBooks(params = {}) {
  const res = await apiClient.get('/admin/books', { params });
  return res.data.data;
}

export async function fetchAdminAuthors(params = {}) {
  const res = await apiClient.get('/admin/authors', { params });
  return res.data.data;
}

export async function saveAdminAuthor(id, payload) {
  const res = id
    ? await apiClient.patch(`/admin/authors/${id}`, payload)
    : await apiClient.post('/admin/authors', payload);
  return res.data.data;
}

export async function fetchAdminPublishers(params = {}) {
  const res = await apiClient.get('/admin/publishers', { params });
  return res.data.data;
}

export async function saveAdminPublisher(id, payload) {
  const res = id
    ? await apiClient.patch(`/admin/publishers/${id}`, payload)
    : await apiClient.post('/admin/publishers', payload);
  return res.data.data;
}

export async function saveAdminCategory(id, payload) {
  const res = id
    ? await apiClient.put(`/admin/categories/${id}`, payload)
    : await apiClient.post('/admin/categories', payload);
  return res.data.data;
}

export async function deleteAdminCategory(id) {
  await apiClient.delete(`/admin/categories/${id}`);
}

export async function fetchAdminOrders(params = {}) {
  const res = await apiClient.get('/admin/orders', { params });
  return res.data.data;
}

export async function fetchAdminPayments(params = {}) {
  const res = await apiClient.get('/admin/payments', { params });
  return res.data.data;
}

export async function refundAdminPayment(paymentId, reason) {
  const res = await apiClient.post(`/payments/${paymentId}/refund`, { reason });
  return res.data.data;
}

export async function fetchAdminSubscriptions(params = {}) {
  const res = await apiClient.get('/admin/subscriptions', { params });
  return res.data.data;
}

export async function fetchAdminReviews(params = {}) {
  const res = await apiClient.get('/admin/reviews', { params });
  return res.data.data;
}

export async function moderateAdminReview(reviewId, moderationStatus) {
  const res = await apiClient.patch(`/admin/reviews/${reviewId}/moderate`, { moderationStatus });
  return res.data.data;
}

export async function resolveAdminReviewReport(reportId, status) {
  const res = await apiClient.patch(`/admin/review-reports/${reportId}`, { status });
  return res.data.data;
}

export async function fetchAdminDocsList() {
  const res = await apiClient.get('/admin/docs');
  return res.data.data;
}

export async function fetchAdminDocContent(docPath) {
  const res = await apiClient.get('/admin/docs/content', { params: { path: docPath } });
  return res.data.data;
}

export async function searchExternalDiscovery(params = {}) {
  const res = await apiClient.get('/admin/discovery/search', { params });
  return res.data.data;
}

export async function importExternalBook(book) {
  const res = await apiClient.post('/admin/discovery/import', { book });
  return res.data.data;
}

export async function batchImportExternalBooks(provider, items) {
  const res = await apiClient.post('/admin/discovery/batch-import', { provider, items });
  return res.data.data;
}

export async function fetchDiscoveryBatches() {
  const res = await apiClient.get('/admin/discovery/batches');
  return res.data.data;
}

export async function fetchDiscoveryBatchStatus(batchId) {
  const res = await apiClient.get(`/admin/discovery/batches/${batchId}`);
  return res.data.data;
}

export async function retryDiscoveryBatch(batchId) {
  const res = await apiClient.post(`/admin/discovery/batches/${batchId}/retry`);
  return res.data.data;
}
