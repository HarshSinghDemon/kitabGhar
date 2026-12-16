import { Op } from 'sequelize';
import models from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { generateRandomToken, hashToken } from '../utils/tokens.js';
import { assertReaderEntitlement } from './readerService.js';

export async function createBookShare(ebookId, user, payload, req = null) {
  const { book } = await assertReaderEntitlement(ebookId, user);

  let recipientUser = null;
  if (payload.recipientEmail) {
    recipientUser = await models.User.findOne({
      where: { email: payload.recipientEmail.trim().toLowerCase() },
    });
  }

  const rawToken = generateRandomToken(24);
  const expiresAt = new Date(Date.now() + Number(payload.expiresInHours || 72) * 60 * 60 * 1000);

  const share = await models.BookShare.create({
    ebookId: book.id,
    ownerUserId: user.sub,
    sharedWithUserId: recipientUser?.id || null,
    shareTokenHash: hashToken(rawToken),
    permission: payload.permission || 'read_notes',
    title: payload.title || `${book.title} — Shared Reading Notes`,
    expiresAt,
  });

  if (recipientUser) {
    await models.Notification.create({
      userId: recipientUser.id,
      type: 'shared_book_invite',
      title: 'Shared Book Invitation',
      message: `You were invited to collaborate on "${book.title}".`,
      channel: 'in_app',
      metadataJson: { shareId: share.id, ebookId: book.id },
    });
  }

  await recordAuditLog({
    actorUserId: user.sub,
    action: 'sharing.create_link',
    entityType: 'book_share',
    entityId: share.id,
    req,
    details: { ebookId: book.id, permission: share.permission },
  });

  return {
    share,
    shareToken: rawToken,
    sharePath: `/shared/${rawToken}`,
  };
}

export async function listMyShares(userId) {
  return models.BookShare.findAll({
    where: { ownerUserId: userId },
    include: [
      { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug', 'coverImageUrl'] },
      { model: models.User, as: 'recipient', attributes: ['id', 'email'] },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function revokeShare(shareId, userId, req = null) {
  const share = await models.BookShare.findOne({ where: { id: shareId, ownerUserId: userId } });
  if (!share) throw ApiError.notFound('Share link not found');

  await share.update({ revokedAt: new Date() });

  await recordAuditLog({
    actorUserId: userId,
    action: 'sharing.revoke',
    entityType: 'book_share',
    entityId: share.id,
    req,
  });

  return share;
}

export async function resolveSharedBook(rawToken, viewerUser = null) {
  const share = await models.BookShare.findOne({
    where: {
      shareTokenHash: hashToken(rawToken),
      revokedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
    include: [
      {
        model: models.Ebook,
        as: 'ebook',
        attributes: ['id', 'title', 'subtitle', 'slug', 'summary', 'coverImageUrl'],
        include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
      },
      {
        model: models.User,
        as: 'owner',
        attributes: ['id'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
      },
    ],
  });

  if (!share) {
    throw ApiError.notFound('Share link is invalid, expired, or has been revoked');
  }

  if (share.sharedWithUserId && (!viewerUser || viewerUser.sub !== share.sharedWithUserId)) {
    throw ApiError.forbidden('This shared link is restricted to a specific recipient');
  }

  const includeAnnotations = share.permission === 'read_notes' || share.permission === 'collaborate';
  const [sharedAnnotations, discussions] = await Promise.all([
    includeAnnotations
      ? models.Annotation.findAll({
          where: {
            ebookId: share.ebookId,
            userId: share.ownerUserId,
            visibility: { [Op.in]: ['shared_link', 'public'] },
          },
          order: [['created_at', 'DESC']],
        })
      : [],
    models.SharedDiscussion.findAll({
      where: { ebookId: share.ebookId },
      include: [
        {
          model: models.User,
          as: 'author',
          attributes: ['id'],
          include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
        },
      ],
      order: [['created_at', 'ASC']],
    }),
  ]);

  return {
    share: {
      id: share.id,
      title: share.title,
      permission: share.permission,
      expiresAt: share.expiresAt,
      owner: share.owner,
    },
    book: share.ebook,
    annotations: sharedAnnotations,
    discussions,
  };
}

export async function listDiscussions(ebookId) {
  return models.SharedDiscussion.findAll({
    where: { ebookId },
    include: [
      {
        model: models.User,
        as: 'author',
        attributes: ['id'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
      },
    ],
    order: [['created_at', 'ASC']],
  });
}

export async function postDiscussion(ebookId, user, payload) {
  // Either user has reading entitlement OR valid active collaborate share
  let allowed = false;
  try {
    await assertReaderEntitlement(ebookId, user);
    allowed = true;
  } catch {
    if (payload.shareId) {
      const share = await models.BookShare.findOne({
        where: {
          id: payload.shareId,
          ebookId,
          permission: 'collaborate',
          revokedAt: null,
          expiresAt: { [Op.gt]: new Date() },
        },
      });
      if (share) allowed = true;
    }
  }

  if (!allowed) {
    throw ApiError.forbidden('You need reading entitlement or collaborate share permission to post');
  }

  return models.SharedDiscussion.create({
    ebookId,
    shareId: payload.shareId || null,
    userId: user.sub,
    parentId: payload.parentId || null,
    locationRef: payload.locationRef || null,
    message: payload.message,
  });
}
