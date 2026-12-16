import { getCachedBookBinary, setCachedBookBinary } from '../utils/readerCache.js';
import apiClient from './apiClient.js';

export async function fetchReaderSession(ebookId) {
  const res = await apiClient.get(`/reader/${ebookId}/session`);
  return res.data.data;
}

export async function fetchReaderBinary(ebookId, format, isPublicFree = false) {
  const cached = await getCachedBookBinary(ebookId, format);
  if (cached) {
    return cached;
  }

  const url = isPublicFree ? `/books/${ebookId}/file` : `/reader/${ebookId}/stream/${format}`;
  const res = await apiClient.get(url, {
    params: isPublicFree ? { format } : undefined,
    responseType: 'arraybuffer',
    validateStatus: (s) => s === 200 || s === 422,
  });
  if (res.status === 422) {
    const decoder = new TextDecoder();
    const parsed = JSON.parse(decoder.decode(res.data));
    const err = new Error(parsed?.error?.message || 'Format conversion unavailable');
    err.status = 422;
    throw err;
  }
  if (res.data) {
    setCachedBookBinary(ebookId, format, res.data);
  }
  return res.data;
}

export async function syncReadingProgress(ebookId, payload) {
  const res = await apiClient.put(`/reader/${ebookId}/progress`, payload, {
    validateStatus: (s) => s === 200 || s === 409,
  });
  return res.data;
}

export async function updateShelfStatus(ebookId, readingStatus) {
  const res = await apiClient.patch(`/reader/${ebookId}/status`, { readingStatus });
  return res.data.data;
}

export async function saveReaderPreferences(prefs) {
  const res = await apiClient.put('/reader/preferences', prefs);
  return res.data.data;
}

export async function fetchReadingStats() {
  const res = await apiClient.get('/reader/stats');
  return res.data.data;
}

export async function fetchAllBookmarks() {
  const res = await apiClient.get('/reader/bookmarks');
  return res.data.data;
}

export async function addBookmark(ebookId, payload) {
  const res = await apiClient.post(`/reader/${ebookId}/bookmarks`, payload);
  return res.data.data;
}

export async function deleteBookmark(bookmarkId) {
  await apiClient.delete(`/reader/bookmarks/${bookmarkId}`);
}

export async function addAnnotation(ebookId, payload) {
  const res = await apiClient.post(`/reader/${ebookId}/annotations`, payload);
  return res.data.data;
}

export async function updateAnnotation(annotationId, payload) {
  const res = await apiClient.patch(`/reader/annotations/${annotationId}`, payload);
  return res.data.data;
}

export async function deleteAnnotation(annotationId) {
  await apiClient.delete(`/reader/annotations/${annotationId}`);
}

export async function createBookShare(ebookId, payload) {
  const res = await apiClient.post(`/sharing/books/${ebookId}`, payload);
  return res.data.data;
}

export async function fetchMyShares() {
  const res = await apiClient.get('/sharing/my-shares');
  return res.data.data;
}

export async function revokeBookShare(shareId) {
  const res = await apiClient.delete(`/sharing/${shareId}`);
  return res.data.data;
}

export async function resolveSharedBook(token) {
  const res = await apiClient.get(`/sharing/shared/${token}`);
  return res.data.data;
}

export async function fetchBookDiscussions(ebookId) {
  const res = await apiClient.get(`/sharing/books/${ebookId}/discussions`);
  return res.data.data;
}

export async function postBookDiscussion(ebookId, payload) {
  const res = await apiClient.post(`/sharing/books/${ebookId}/discussions`, payload);
  return res.data.data;
}
