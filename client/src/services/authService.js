import apiClient, { setAccessToken } from './apiClient.js';

export async function registerAccount(payload) {
  const res = await apiClient.post('/auth/register', payload);
  setAccessToken(res.data.data.accessToken);
  return res.data.data;
}

export async function loginAccount(payload) {
  const res = await apiClient.post('/auth/login', payload);
  setAccessToken(res.data.data.accessToken);
  return res.data.data;
}

export async function refreshSession() {
  const res = await apiClient.post('/auth/refresh');
  setAccessToken(res.data.data.accessToken);
  return res.data.data;
}

export async function logoutAccount() {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    setAccessToken(null);
  }
}

export async function fetchCurrentUser() {
  const res = await apiClient.get('/auth/me');
  return res.data.data;
}

export async function verifyEmail(token) {
  const res = await apiClient.post('/auth/verify-email', { token });
  return res.data.data;
}

export async function resendVerification() {
  const res = await apiClient.post('/auth/resend-verification');
  return res.data.data;
}

export async function forgotPassword(email) {
  const res = await apiClient.post('/auth/forgot-password', { email });
  return res.data;
}

export async function resetPassword(payload) {
  const res = await apiClient.post('/auth/reset-password', payload);
  return res.data;
}
