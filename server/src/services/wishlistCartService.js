import models from '../models/index.js';
import ApiError from '../utils/ApiError.js';

const COUPONS = {
  KITAB10: 0.1,
  READER20: 0.2,
};

export async function getWishlist(userId) {
  return models.WishlistItem.findAll({
    where: { userId },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        include: [
          { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
          { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        ],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function addToWishlist(userId, ebookId) {
  const book = await models.Ebook.findByPk(ebookId);
  if (!book || book.status !== 'published') {
    throw ApiError.notFound('Book not found');
  }

  const [item] = await models.WishlistItem.findOrCreate({
    where: { userId, ebookId },
    defaults: { userId, ebookId },
  });
  return item;
}

export async function removeFromWishlist(userId, ebookId) {
  const deleted = await models.WishlistItem.destroy({ where: { userId, ebookId } });
  if (!deleted) throw ApiError.notFound('Wishlist item not found');
  return true;
}

export function calculateCartSummary(items, couponCode = null) {
  let subtotal = 0;
  for (const item of items) {
    const book = item.ebook;
    if (!book) continue;
    const effectivePrice = book.discountPrice !== null ? Number(book.discountPrice) : Number(book.price);
    subtotal += effectivePrice * Number(item.quantity || 1);
  }

  const normalizedCode = couponCode ? String(couponCode).trim().toUpperCase() : null;
  const discountRate = normalizedCode && COUPONS[normalizedCode] ? COUPONS[normalizedCode] : 0;
  const discountAmount = Number((subtotal * discountRate).toFixed(2));
  const totalAmount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  return {
    subtotalAmount: Number(subtotal.toFixed(2)),
    discountAmount,
    couponCode: discountRate > 0 ? normalizedCode : null,
    taxAmount: 0,
    totalAmount,
    currency: 'INR',
  };
}

export async function getCart(userId, couponCode = null) {
  const items = await models.CartItem.findAll({
    where: { userId },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        include: [
          { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
          { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        ],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  return {
    items,
    summary: calculateCartSummary(items, couponCode),
  };
}

export async function addToCart(userId, ebookId, quantity = 1) {
  const book = await models.Ebook.findByPk(ebookId);
  if (!book || book.status !== 'published') {
    throw ApiError.notFound('Book not found');
  }

  const [item, created] = await models.CartItem.findOrCreate({
    where: { userId, ebookId },
    defaults: { userId, ebookId, quantity },
  });

  if (!created) {
    await item.update({ quantity });
  }

  return getCart(userId);
}

export async function updateCartQuantity(userId, ebookId, quantity) {
  const item = await models.CartItem.findOne({ where: { userId, ebookId } });
  if (!item) throw ApiError.notFound('Cart item not found');
  await item.update({ quantity });
  return getCart(userId);
}

export async function removeFromCart(userId, ebookId) {
  await models.CartItem.destroy({ where: { userId, ebookId } });
  return getCart(userId);
}

export async function clearCart(userId) {
  await models.CartItem.destroy({ where: { userId } });
  return getCart(userId);
}
