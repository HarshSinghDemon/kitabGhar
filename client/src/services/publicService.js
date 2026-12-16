import apiClient from './apiClient.js';

export async function subscribeNewsletter(email) {
  const res = await apiClient.post('/public/newsletter', { email });
  return res.data;
}

export async function submitContactInquiry(payload) {
  const res = await apiClient.post('/public/contact', payload);
  return res.data;
}
