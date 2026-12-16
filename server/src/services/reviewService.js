import { Op } from 'sequelize';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';

export async function listBookReviews(ebookId) {
  return models.Review.findAll({
    where: { ebookId, moderationStatus: 'approved' },
    include: [
      {
        model: models.User,
        as: 'user',
        attributes: ['id'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
      },
    ],
    order: [['rating', 'DESC'], ['created_at', 'DESC']],
  });
}

export async function recalculateBookRating(ebookId, transaction = null) {
  const [stats] = await models.Review.findAll({
    where: { ebookId, moderationStatus: 'approved' },
    attributes: [
      [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'totalCount'],
    ],
    raw: true,
    transaction,
  });

  const averageRating = Number(Number(stats?.avgRating || 0).toFixed(2));
  const reviewCount = Number(stats?.totalCount || 0);

  await models.Ebook.update(
    { averageRating, reviewCount },
    { where: { id: ebookId }, transaction }
  );
}

export async function submitBookReview(ebookId, userId, payload, req = null) {
  const book = await models.Ebook.findByPk(ebookId);
  if (!book || book.status !== 'published') {
    throw ApiError.notFound('Book not found');
  }

  // Entitlement check: must own book, have active subscription, or book is free
  const isFree = Number(book.price) === 0;
  const [owned, activeSub, existingReview] = await Promise.all([
    models.PersonalLibrary.findOne({ where: { userId, ebookId } }),
    models.Subscription.findOne({
      where: { userId, status: 'active', endsAt: { [Op.gt]: new Date() } },
    }),
    models.Review.findOne({ where: { userId, ebookId } }),
  ]);

  if (!isFree && !owned && !activeSub) {
    throw ApiError.forbidden('You must own this eBook or have an active subscription to submit a review');
  }

  if (existingReview) {
    throw ApiError.conflict('You have already submitted a review for this eBook');
  }

  const created = await sequelize.transaction(async (t) => {
    const review = await models.Review.create(
      {
        userId,
        ebookId,
        rating: payload.rating,
        title: payload.title || null,
        comment: payload.comment,
        moderationStatus: 'approved',
      },
      { transaction: t }
    );
    await recalculateBookRating(ebookId, t);
    return review;
  });

  await recordAuditLog({
    actorUserId: userId,
    action: 'review.create',
    entityType: 'review',
    entityId: created.id,
    req,
    details: { ebookId, rating: payload.rating },
  });

  return created;
}

export async function reportReview(reviewId, userId, reason) {
  const review = await models.Review.findByPk(reviewId);
  if (!review) throw ApiError.notFound('Review not found');

  const existing = await models.ReviewReport.findOne({
    where: { reviewId, reporterUserId: userId },
  });
  if (existing) {
    throw ApiError.conflict('You have already reported this review');
  }

  return models.ReviewReport.create({
    reviewId,
    reporterUserId: userId,
    reason,
    status: 'open',
  });
}
