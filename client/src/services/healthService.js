import apiClient from './apiClient.js';

export async function fetchSystemHealth() {
  const response = await apiClient.get('/health', {
    validateStatus: (status) => status === 200 || status === 503,
  });
  return response.data;
}
