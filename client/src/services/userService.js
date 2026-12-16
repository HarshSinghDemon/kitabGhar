import apiClient from './apiClient.js';

export async function fetchCustomerDashboard() {
  const res = await apiClient.get('/users/dashboard');
  return res.data.data;
}

export async function fetchMyLibrary(filter = 'all') {
  const res = await apiClient.get('/users/library', { params: { filter } });
  return res.data.data;
}

export async function fetchReadingHistory() {
  const res = await apiClient.get('/users/reading-history');
  return res.data.data;
}

export async function fetchNotifications() {
  const res = await apiClient.get('/users/notifications');
  return res.data.data;
}

export async function markNotificationRead(id) {
  const res = await apiClient.patch(`/users/notifications/${id}/read`);
  return res.data.data;
}

export async function markAllNotificationsRead() {
  await apiClient.patch('/users/notifications/read-all');
}

export async function fetchMyReviews() {
  const res = await apiClient.get('/users/reviews');
  return res.data.data;
}

export async function updateProfile(payload) {
  const res = await apiClient.put('/users/profile', payload);
  return res.data.data;
}

export async function changePassword(payload) {
  const res = await apiClient.put('/users/change-password', payload);
  return res.data;
}
