import apiClient from './apiClient.js';

export async function fetchLibraryDashboard(institutionId = null) {
  const res = await apiClient.get('/library/dashboard', {
    params: institutionId ? { institutionId } : {},
  });
  return res.data.data;
}

export async function fetchMyLibraryMemberRecord() {
  const res = await apiClient.get('/library/my-record');
  return res.data.data;
}

export async function fetchInstitutions() {
  const res = await apiClient.get('/library/institutions');
  return res.data.data;
}

export async function saveInstitution(id, payload) {
  const res = id
    ? await apiClient.put(`/library/institutions/${id}`, payload)
    : await apiClient.post('/library/institutions', payload);
  return res.data.data;
}

export async function fetchBranches(institutionId = null) {
  const res = await apiClient.get('/library/branches', {
    params: institutionId ? { institutionId } : {},
  });
  return res.data.data;
}

export async function createBranch(payload) {
  const res = await apiClient.post('/library/branches', payload);
  return res.data.data;
}

export async function fetchLibrarians() {
  const res = await apiClient.get('/library/librarians');
  return res.data.data;
}

export async function fetchLibraryMembers(params = {}) {
  const res = await apiClient.get('/library/members', { params });
  return res.data.data;
}

export async function createLibraryMember(payload) {
  const res = await apiClient.post('/library/members', payload);
  return res.data.data;
}

export async function updateLibraryMember(id, payload) {
  const res = await apiClient.put(`/library/members/${id}`, payload);
  return res.data.data;
}

export async function fetchPhysicalBooks(params = {}) {
  const res = await apiClient.get('/library/books', { params });
  return res.data.data;
}

export async function createPhysicalBook(payload) {
  const res = await apiClient.post('/library/books', payload);
  return res.data.data;
}

export async function addPhysicalBookCopy(payload) {
  const res = await apiClient.post('/library/copies', payload);
  return res.data.data;
}

export async function issuePhysicalBook(payload) {
  const res = await apiClient.post('/library/circulation/issue', payload);
  return res.data.data;
}

export async function returnPhysicalBook(payload) {
  const res = await apiClient.post('/library/circulation/return', payload);
  return res.data.data;
}

export async function renewPhysicalBook(payload) {
  const res = await apiClient.post('/library/circulation/renew', payload);
  return res.data.data;
}

export async function fetchLibraryTransactions(params = {}) {
  const res = await apiClient.get('/library/transactions', { params });
  return res.data.data;
}

export async function fetchLibraryFines(params = {}) {
  const res = await apiClient.get('/library/fines', { params });
  return res.data.data;
}

export async function payLibraryFine(fineId, payload) {
  const res = await apiClient.post(`/library/fines/${fineId}/pay`, payload);
  return res.data.data;
}

export async function fetchLibraryBills() {
  const res = await apiClient.get('/library/bills');
  return res.data.data;
}

export async function createLibraryBill(payload) {
  const res = await apiClient.post('/library/bills', payload);
  return res.data.data;
}

export async function payLibraryBill(billId, payload) {
  const res = await apiClient.post(`/library/bills/${billId}/pay`, payload);
  return res.data.data;
}
