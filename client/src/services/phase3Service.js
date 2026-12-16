import apiClient from './apiClient.js';

export async function fetchRecommendations(limit = 8) {
  const res = await apiClient.get('/recommendations/me', { params: { limit } });
  return res.data.data;
}

export async function fetchSimilarBooks(ebookId) {
  const res = await apiClient.get(`/recommendations/similar/${ebookId}`);
  return res.data.data;
}

export async function deleteNotification(id) {
  await apiClient.delete(`/users/notifications/${id}`);
}

export async function fetchNotificationPreferences() {
  const res = await apiClient.get('/users/notifications/preferences');
  return res.data.data;
}

export async function updateNotificationPreferences(payload) {
  const res = await apiClient.put('/users/notifications/preferences', payload);
  return res.data.data;
}

export async function fetchMySupportTickets() {
  const res = await apiClient.get('/support/my-tickets');
  return res.data.data;
}

export async function createSupportTicket(formData) {
  const res = await apiClient.post('/support/tickets', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function fetchSupportTicketDetail(id) {
  const res = await apiClient.get(`/support/tickets/${id}`);
  return res.data.data;
}

export async function replySupportTicket(id, formData) {
  const res = await apiClient.post(`/support/tickets/${id}/reply`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function fetchAdminSupportTickets(params = {}) {
  const res = await apiClient.get('/support/admin/tickets', { params });
  return res.data.data;
}

export async function updateAdminSupportTicket(id, payload) {
  const res = await apiClient.patch(`/support/admin/tickets/${id}`, payload);
  return res.data.data;
}

export async function fetchAdminAnalytics() {
  const res = await apiClient.get('/admin/analytics');
  return res.data.data;
}

export async function fetchAdminAuditLogs(params = {}) {
  const res = await apiClient.get('/admin/audit-logs', { params });
  return res.data.data;
}

export async function fetchAdminSettings() {
  const res = await apiClient.get('/admin/settings');
  return res.data.data;
}

export async function saveAdminSetting(payload) {
  const res = await apiClient.put('/admin/settings', payload);
  return res.data.data;
}

export async function broadcastAdminAnnouncement(payload) {
  const res = await apiClient.post('/admin/announcements', payload);
  return res.data.data;
}

export async function fetchIntegrationsStatus() {
  const res = await apiClient.get('/integrations/status');
  return res.data.data;
}

export async function fetchDevEmailOutbox() {
  const res = await apiClient.get('/integrations/dev-email-outbox');
  return res.data.data;
}
