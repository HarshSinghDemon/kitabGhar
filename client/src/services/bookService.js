import apiClient from './apiClient.js';

export async function fetchHomepageData() {
  const res = await apiClient.get('/books/homepage');
  return res.data.data;
}

export async function fetchBooks(params = {}) {
  const res = await apiClient.get('/books', { params });
  return res.data.data;
}

export async function searchBooks(params = {}) {
  const res = await apiClient.get('/books/search', { params });
  return res.data.data;
}

export async function autocompleteBooks(q) {
  const res = await apiClient.get('/books/autocomplete', { params: { q } });
  return res.data.data;
}

export async function fetchSearchHistory() {
  const res = await apiClient.get('/books/search-history');
  return res.data.data;
}

export async function fetchBookDetail(idOrSlug) {
  const res = await apiClient.get(`/books/${idOrSlug}`);
  return res.data.data;
}

export async function fetchCategories() {
  const res = await apiClient.get('/categories');
  return res.data.data;
}

export async function fetchAuthors() {
  const res = await apiClient.get('/authors');
  return res.data.data;
}

export async function fetchAuthorDetail(id) {
  const res = await apiClient.get(`/authors/${id}`);
  return res.data.data;
}

export async function fetchPublishers() {
  const res = await apiClient.get('/publishers');
  return res.data.data;
}

export async function fetchPublisherDetail(id) {
  const res = await apiClient.get(`/publishers/${id}`);
  return res.data.data;
}

export async function submitReview(ebookId, payload) {
  const res = await apiClient.post(`/reviews/book/${ebookId}`, payload);
  return res.data.data;
}

export async function reportReview(reviewId, reason) {
  const res = await apiClient.post(`/reviews/${reviewId}/report`, { reason });
  return res.data.data;
}
