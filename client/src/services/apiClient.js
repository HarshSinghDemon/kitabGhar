import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

let memoryAccessToken = null;

export function setAccessToken(token) {
  memoryAccessToken = token || null;
}

export function getAccessToken() {
  return memoryAccessToken;
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (memoryAccessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${memoryAccessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    enriched.details = error.response?.data?.error?.details || null;
    return Promise.reject(enriched);
  }
);

export default apiClient;
