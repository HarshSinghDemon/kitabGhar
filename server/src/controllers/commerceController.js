import * as commerceService from '../services/commerceService.js';
import * as wishlistCartService from '../services/wishlistCartService.js';
import asyncHandler from '../utils/asyncHandler.js';

// --- Wishlist ---
export const getWishlist = asyncHandler(async (req, res) => {
  const items = await wishlistCartService.getWishlist(req.user.sub);
  res.status(200).json({ success: true, data: items });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const item = await wishlistCartService.addToWishlist(req.user.sub, req.params.ebookId);
  res.status(201).json({ success: true, data: item });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await wishlistCartService.removeFromWishlist(req.user.sub, req.params.ebookId);
  res.status(200).json({ success: true, message: 'Removed from wishlist' });
});

// --- Cart ---
export const getCart = asyncHandler(async (req, res) => {
  const cart = await wishlistCartService.getCart(req.user.sub, req.query.couponCode);
  res.status(200).json({ success: true, data: cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const cart = await wishlistCartService.addToCart(req.user.sub, req.body.ebookId, req.body.quantity);
  res.status(201).json({ success: true, data: cart });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await wishlistCartService.updateCartQuantity(req.user.sub, req.params.ebookId, req.body.quantity);
  res.status(200).json({ success: true, data: cart });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await wishlistCartService.removeFromCart(req.user.sub, req.params.ebookId);
  res.status(200).json({ success: true, data: cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await wishlistCartService.clearCart(req.user.sub);
  res.status(200).json({ success: true, data: cart });
});

// --- Orders ---
export const checkout = asyncHandler(async (req, res) => {
  const result = await commerceService.createCheckoutOrder(req.user.sub, req.body, req);
  res.status(201).json({ success: true, data: result });
});

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await commerceService.getUserOrders(req.user.sub);
  res.status(200).json({ success: true, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const order = await commerceService.getOrderDetail(req.user.sub, req.params.id, isAdmin);
  res.status(200).json({ success: true, data: order });
});

export const getOrderInvoice = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const order = await commerceService.getOrderDetail(req.user.sub, req.params.id, isAdmin);
  res.status(200).json({
    success: true,
    data: {
      invoiceNumber: order.invoiceNumber || `INV-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      orderedAt: order.orderedAt,
      status: order.status,
      billingName: order.billingName,
      billingEmail: order.billingEmail,
      subtotalAmount: order.subtotalAmount,
      discountAmount: order.discountAmount,
      taxAmount: order.taxAmount,
      totalAmount: order.totalAmount,
      currency: order.currency,
      items: order.items,
      payments: order.payments,
    },
  });
});

// --- Payments ---
export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await commerceService.verifyPaymentOnBackend(req.user.sub, req.body, req);
  res.status(result.verified ? 200 : 402).json({
    success: result.verified,
    data: result,
  });
});

export const getBillingHistory = asyncHandler(async (req, res) => {
  const history = await commerceService.getBillingHistory(req.user.sub);
  res.status(200).json({ success: true, data: history });
});

export const refundPayment = asyncHandler(async (req, res) => {
  const payment = await commerceService.refundPayment(req.params.id, req.body.reason, req.user, req);
  res.status(200).json({ success: true, data: payment });
});

// --- Subscriptions ---
export const listPlans = asyncHandler(async (_req, res) => {
  const plans = await commerceService.listSubscriptionPlans();
  res.status(200).json({ success: true, data: plans });
});

export const getMySubscriptions = asyncHandler(async (req, res) => {
  const subs = await commerceService.getUserSubscriptions(req.user.sub);
  res.status(200).json({ success: true, data: subs });
});

export const subscribe = asyncHandler(async (req, res) => {
  const result = await commerceService.subscribeToPlan(req.user.sub, req.body, req);
  res.status(201).json({ success: true, data: result });
});

export const cancelSubscription = asyncHandler(async (req, res) => {
  const sub = await commerceService.cancelSubscription(req.user.sub, req.params.id);
  res.status(200).json({ success: true, data: sub });
});

export const renewSubscription = asyncHandler(async (req, res) => {
  const sub = await commerceService.renewSubscription(req.user.sub, req.params.id);
  res.status(200).json({ success: true, data: sub });
});
