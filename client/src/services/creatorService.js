import apiClient from './apiClient.js';

export async function fetchAuthorDashboard() {
  const res = await apiClient.get('/authors/me/dashboard');
  return res.data.data;
}

export async function updateAuthorProfile(payload) {
  const res = await apiClient.put('/authors/me/profile', payload);
  return res.data.data;
}

export async function fetchPublisherDashboard() {
  const res = await apiClient.get('/publishers/me/dashboard');
  return res.data.data;
}

export async function updatePublisherProfile(payload) {
  const res = await apiClient.put('/publishers/me/profile', payload);
  return res.data.data;
}

export async function createBook(payload) {
  const res = await apiClient.post('/books', payload);
  return res.data.data;
}

export async function updateBook(id, payload) {
  const res = await apiClient.put(`/books/${id}`, payload);
  return res.data.data;
}

export async function updateBookStatus(id, status) {
  const res = await apiClient.patch(`/books/${id}/status`, { status });
  return res.data.data;
}

export async function uploadBookFiles(ebookId, files, isSample = false, onProgress = null) {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  formData.append('isSample', String(isSample));

  const res = await apiClient.post(`/uploads/books/${ebookId}/files`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });
  return res.data.data;
}

export async function uploadBookCover(ebookId, file) {
  const formData = new FormData();
  formData.append('cover', file);
  const res = await apiClient.post(`/uploads/books/${ebookId}/cover`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function bulkImportCsv(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post('/uploads/bulk-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}
