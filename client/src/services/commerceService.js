import apiClient from './apiClient.js';

export async function fetchWishlist() {
  const res = await apiClient.get('/wishlist');
  return res.data.data;
}

export async function addToWishlist(ebookId) {
  const res = await apiClient.post(`/wishlist/${ebookId}`);
  return res.data.data;
}

export async function removeFromWishlist(ebookId) {
  await apiClient.delete(`/wishlist/${ebookId}`);
}

export async function fetchCart(couponCode = '') {
  const res = await apiClient.get('/cart', { params: couponCode ? { couponCode } : {} });
  return res.data.data;
}

export async function addToCart(ebookId, quantity = 1) {
  const res = await apiClient.post('/cart', { ebookId, quantity });
  return res.data.data;
}

export async function updateCartQuantity(ebookId, quantity) {
  const res = await apiClient.patch(`/cart/${ebookId}`, { quantity });
  return res.data.data;
}

export async function removeCartItem(ebookId) {
  const res = await apiClient.delete(`/cart/${ebookId}`);
  return res.data.data;
}

export async function checkoutOrder(payload) {
  const res = await apiClient.post('/orders/checkout', payload);
  return res.data.data;
}

export async function verifyPayment(payload) {
  const res = await apiClient.post('/payments/verify', payload, {
    validateStatus: (status) => status === 200 || status === 402,
  });
  return res.data;
}

export async function fetchOrders() {
  const res = await apiClient.get('/orders');
  return res.data.data;
}

export async function fetchOrderDetail(id) {
  const res = await apiClient.get(`/orders/${id}`);
  return res.data.data;
}

export async function fetchOrderInvoice(id) {
  const res = await apiClient.get(`/orders/${id}/invoice`);
  return res.data.data;
}

export async function fetchBillingHistory() {
  const res = await apiClient.get('/payments/billing-history');
  return res.data.data;
}

export async function fetchSubscriptionPlans() {
  const res = await apiClient.get('/subscriptions/plans');
  return res.data.data;
}

export async function fetchMySubscriptions() {
  const res = await apiClient.get('/subscriptions/me');
  return res.data.data;
}

export async function subscribeToPlan(payload) {
  const res = await apiClient.post('/subscriptions/subscribe', payload);
  return res.data.data;
}

export async function cancelSubscription(id) {
  const res = await apiClient.post(`/subscriptions/${id}/cancel`);
  return res.data.data;
}

export async function renewSubscription(id) {
  const res = await apiClient.post(`/subscriptions/${id}/renew`);
  return res.data.data;
}
