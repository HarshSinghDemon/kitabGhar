import { Op } from 'sequelize';
import models from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export function getRecommendationAdapterStatus() {
  const endpoint = process.env.AI_RECOMMENDATION_ENDPOINT || '';
  const apiKey = process.env.AI_RECOMMENDATION_API_KEY || '';
  return {
    externalAiConfigured: Boolean(endpoint && apiKey),
    activeEngine: endpoint && apiKey ? 'external_ai_plus_rules' : 'rules_and_collaborative_filtering',
    endpointConfigured: Boolean(endpoint),
  };
}

export async function getPersonalizedRecommendations(userId = null, limit = 8) {
  const adapterStatus = getRecommendationAdapterStatus();

  const allPublished = await models.Ebook.findAll({
    where: { status: 'published' },
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName', 'verified'] },
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ],
  });

  if (!userId) {
    const sorted = [...allPublished]
      .sort((a, b) => Number(b.averageRating) * 20 + b.downloadsCount / 200 - (Number(a.averageRating) * 20 + a.downloadsCount / 200))
      .slice(0, limit)
      .map((book) => ({
        book,
        score: Number((Number(book.averageRating) * 20 + Math.min(20, book.downloadsCount / 250)).toFixed(1)),
        reason: 'Popular & highly rated across KitabGhar',
      }));

    return { engine: adapterStatus, recommendations: sorted };
  }

  const [libraryRows, progressRows, bookmarkRows, userReviews] = await Promise.all([
    models.PersonalLibrary.findAll({ where: { userId } }),
    models.ReadingProgress.findAll({ where: { userId } }),
    models.Bookmark.findAll({ where: { userId } }),
    models.Review.findAll({ where: { userId } }),
  ]);

  const ownedBookIds = new Set(libraryRows.map((l) => l.ebookId));
  const interactedBookIds = new Set([
    ...ownedBookIds,
    ...progressRows.map((p) => p.ebookId),
    ...bookmarkRows.map((b) => b.ebookId),
    ...userReviews.filter((r) => r.rating >= 4).map((r) => r.ebookId),
  ]);

  // Collaborative filtering: find peers who interacted with / rated the same books
  const collaborativeBoosts = new Map();
  if (interactedBookIds.size > 0) {
    const peerLibraries = await models.PersonalLibrary.findAll({
      where: {
        ebookId: { [Op.in]: [...interactedBookIds] },
        userId: { [Op.ne]: userId },
      },
      attributes: ['userId'],
      limit: 50,
    });
    const peerIds = [...new Set(peerLibraries.map((p) => p.userId))];

    if (peerIds.length > 0) {
      const peerOtherBooks = await models.PersonalLibrary.findAll({
        where: {
          userId: { [Op.in]: peerIds },
          ebookId: { [Op.notIn]: [...ownedBookIds] },
        },
        attributes: ['ebookId'],
      });
      for (const row of peerOtherBooks) {
        collaborativeBoosts.set(row.ebookId, (collaborativeBoosts.get(row.ebookId) || 0) + 15);
      }
    }
  }

  // Derive user category, author, genre, and tag affinities
  const preferredCategories = new Map();
  const preferredAuthors = new Map();
  const preferredTags = new Set();

  for (const book of allPublished) {
    if (interactedBookIds.has(book.id)) {
      preferredCategories.set(book.categoryId, (preferredCategories.get(book.categoryId) || 0) + 1);
      preferredAuthors.set(book.authorId, (preferredAuthors.get(book.authorId) || 0) + 1);
      for (const tag of book.tags || []) {
        preferredTags.add(tag.slug);
      }
    }
  }

  const scored = allPublished
    .filter((b) => !ownedBookIds.has(b.id))
    .map((book) => {
      let score = Number(book.averageRating || 0) * 10 + Math.min(15, (book.downloadsCount || 0) / 300);
      const reasons = [];

      if (collaborativeBoosts.has(book.id)) {
        score += collaborativeBoosts.get(book.id);
        reasons.push('Readers with similar tastes enjoyed this');
      }

      if (preferredCategories.has(book.categoryId)) {
        score += 25 * preferredCategories.get(book.categoryId);
        reasons.push(`Matches your interest in ${book.category?.name}`);
      }

      if (preferredAuthors.has(book.authorId)) {
        score += 20;
        reasons.push(`By ${book.author?.penName}, an author you read`);
      }

      const matchingTags = (book.tags || []).filter((t) => preferredTags.has(t.slug));
      if (matchingTags.length > 0) {
        score += matchingTags.length * 8;
        reasons.push(`Related topic: ${matchingTags[0].name}`);
      }

      if (reasons.length === 0) {
        reasons.push('Trending & top-rated edition');
      }

      return {
        book,
        score: Number(score.toFixed(1)),
        reason: reasons[0],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (adapterStatus.externalAiConfigured) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(process.env.AI_RECOMMENDATION_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.AI_RECOMMENDATION_API_KEY}`,
        },
        body: JSON.stringify({
          userId,
          candidateIds: scored.map((s) => s.book.id),
          limit,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const aiPayload = await res.json();
        if (Array.isArray(aiPayload?.rankedIds) && aiPayload.rankedIds.length > 0) {
          const byId = new Map(scored.map((s) => [s.book.id, s]));
          const reranked = aiPayload.rankedIds
            .map((id) => byId.get(id))
            .filter(Boolean);
          if (reranked.length > 0) {
            return { engine: adapterStatus, recommendations: reranked.slice(0, limit) };
          }
        }
      }
    } catch {
      // Fall back gracefully to local rules + collaborative filtering engine
    }
  }

  return { engine: adapterStatus, recommendations: scored };
}

export async function getSimilarBooks(ebookId, limit = 6) {
  const target = await models.Ebook.findByPk(ebookId, {
    include: [{ model: models.Tag, as: 'tags', through: { attributes: [] } }],
  });
  if (!target) throw ApiError.notFound('eBook not found');

  const targetTags = new Set((target.tags || []).map((t) => t.slug));
  const candidates = await models.Ebook.findAll({
    where: { status: 'published', id: { [Op.ne]: target.id } },
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ],
  });

  return candidates
    .map((book) => {
      let score = Number(book.averageRating || 0) * 5;
      let reason = 'Recommended edition';
      if (book.categoryId === target.categoryId) {
        score += 30;
        reason = `Similar category: ${book.category?.name}`;
      }
      if (book.authorId === target.authorId) {
        score += 25;
        reason = `More by ${book.author?.penName}`;
      }
      const tagOverlap = (book.tags || []).filter((t) => targetTags.has(t.slug)).length;
      if (tagOverlap > 0) {
        score += tagOverlap * 12;
      }
      return { book, score, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
