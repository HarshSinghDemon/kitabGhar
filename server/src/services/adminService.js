import { Op } from 'sequelize';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { slugify, uniqueSlug } from '../utils/slugify.js';
import { recalculateBookRating } from './reviewService.js';

function getPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 15));
  return { page, limit, offset: (page - 1) * limit };
}

export async function getAdminOverview() {
  const [
    usersCount,
    booksCount,
    publishedBooksCount,
    ordersCount,
    paidRevenueRows,
    activeSubscriptionsCount,
    pendingReviewsCount,
    openReportsCount,
    recentOrders,
    recentUsers,
  ] = await Promise.all([
    models.User.count(),
    models.Ebook.count(),
    models.Ebook.count({ where: { status: 'published' } }),
    models.Order.count(),
    models.Order.findAll({
      where: { status: 'paid' },
      attributes: [[sequelize.fn('SUM', sequelize.col('total_amount')), 'totalRevenue']],
      raw: true,
    }),
    models.Subscription.count({ where: { status: 'active' } }),
    models.Review.count({ where: { moderationStatus: 'pending' } }),
    models.ReviewReport.count({ where: { status: 'open' } }),
    models.Order.findAll({
      include: [{ model: models.User, as: 'user', attributes: ['id', 'email'] }],
      order: [['orderedAt', 'DESC']],
      limit: 6,
    }),
    models.User.findAll({
      include: [
        { model: models.Role, as: 'role', attributes: ['id', 'name', 'slug'] },
        { model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] },
      ],
      order: [['created_at', 'DESC']],
      limit: 6,
    }),
  ]);

  return {
    stats: {
      totalUsers: usersCount,
      totalBooks: booksCount,
      publishedBooks: publishedBooksCount,
      totalOrders: ordersCount,
      totalRevenue: Number(paidRevenueRows[0]?.totalRevenue || 0),
      activeSubscriptions: activeSubscriptionsCount,
      pendingReviews: pendingReviewsCount,
      openReports: openReportsCount,
    },
    recentOrders,
    recentUsers,
  };
}

export async function listUsers(query) {
  const { page, limit, offset } = getPagination(query);
  const q = String(query.q || '').trim();
  const where = q
    ? {
        [Op.or]: [
          { email: { [Op.like]: `%${q}%` } },
          { '$profile.first_name$': { [Op.like]: `%${q}%` } },
          { '$profile.last_name$': { [Op.like]: `%${q}%` } },
        ],
      }
    : {};

  const { count, rows } = await models.User.findAndCountAll({
    where,
    include: [
      { model: models.Role, as: 'role', attributes: ['id', 'name', 'slug'] },
      { model: models.CustomerProfile, as: 'profile' },
      { model: models.LoginCredential, as: 'credential', attributes: ['username', 'lastLoginAt'] },
    ],
    distinct: true,
    subQuery: false,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    items: rows,
    pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) },
  };
}

export async function updateUserRoleOrStatus(targetUserId, { roleId, status }, actor, req = null) {
  const user = await models.User.findByPk(targetUserId);
  if (!user) throw ApiError.notFound('User not found');

  const updates = {};
  if (roleId !== undefined) {
    const role = await models.Role.findByPk(roleId);
    if (!role) throw ApiError.badRequest('Role not found');
    updates.roleId = role.id;
  }
  if (status !== undefined) {
    updates.status = status;
  }

  await user.update(updates);
  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'admin.user_updated',
    entityType: 'user',
    entityId: user.id,
    req,
    details: updates,
  });

  return models.User.findByPk(user.id, {
    include: [
      { model: models.Role, as: 'role' },
      { model: models.CustomerProfile, as: 'profile' },
    ],
  });
}

export async function listRolesAndPermissions() {
  const [roles, permissions] = await Promise.all([
    models.Role.findAll({
      include: [{ model: models.Permission, as: 'permissions', through: { attributes: [] } }],
      order: [['id', 'ASC']],
    }),
    models.Permission.findAll({ order: [['module', 'ASC'], ['key', 'ASC']] }),
  ]);
  return { roles, permissions };
}

export async function createRole({ name, description, permissionIds = [] }) {
  const slug = slugify(name).replace(/-/g, '_');
  const existing = await models.Role.findOne({ where: { slug } });
  if (existing) throw ApiError.conflict('Role already exists');

  return sequelize.transaction(async (t) => {
    const role = await models.Role.create({ name, slug, description }, { transaction: t });
    if (permissionIds.length > 0) {
      await models.RolePermission.bulkCreate(
        permissionIds.map((permissionId) => ({ roleId: role.id, permissionId })),
        { transaction: t }
      );
    }
    return models.Role.findByPk(role.id, {
      include: [{ model: models.Permission, as: 'permissions', through: { attributes: [] } }],
      transaction: t,
    });
  });
}

export async function updateRolePermissions(roleId, permissionIds = [], actor, req = null) {
  const role = await models.Role.findByPk(roleId);
  if (!role) throw ApiError.notFound('Role not found');

  await sequelize.transaction(async (t) => {
    await models.RolePermission.destroy({ where: { roleId }, transaction: t });
    if (permissionIds.length > 0) {
      await models.RolePermission.bulkCreate(
        permissionIds.map((permissionId) => ({ roleId, permissionId })),
        { transaction: t }
      );
    }
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'admin.role_permissions_updated',
    entityType: 'role',
    entityId: roleId,
    req,
    details: { permissionIds },
  });

  return models.Role.findByPk(roleId, {
    include: [{ model: models.Permission, as: 'permissions', through: { attributes: [] } }],
  });
}

export async function listAdminBooks(query) {
  const { page, limit, offset } = getPagination(query);
  const q = String(query.q || '').trim();
  const where = {};
  if (query.status) where.status = query.status;
  if (q) {
    where[Op.or] = [{ title: { [Op.like]: `%${q}%` } }, { isbn: { [Op.like]: `%${q}%` } }];
  }

  const { count, rows } = await models.Ebook.findAndCountAll({
    where,
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
      { model: models.Publisher, as: 'publisher', attributes: ['id', 'name'] },
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'isSample'] },
    ],
    distinct: true,
    order: [['updated_at', 'DESC']],
    limit,
    offset,
  });

  return {
    items: rows,
    pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) },
  };
}

export async function listAdminAuthors(query) {
  const { page, limit, offset } = getPagination(query);
  const q = String(query.q || '').trim();
  const where = q ? { penName: { [Op.like]: `%${q}%` } } : {};
  const { count, rows } = await models.Author.findAndCountAll({ where, order: [['penName', 'ASC']], limit, offset });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function createOrUpdateAuthor(id, payload) {
  if (id) {
    const author = await models.Author.findByPk(id);
    if (!author) throw ApiError.notFound('Author not found');
    await author.update(payload);
    return author;
  }
  return models.Author.create(payload);
}

export async function listAdminPublishers(query) {
  const { page, limit, offset } = getPagination(query);
  const q = String(query.q || '').trim();
  const where = q ? { name: { [Op.like]: `%${q}%` } } : {};
  const { count, rows } = await models.Publisher.findAndCountAll({ where, order: [['name', 'ASC']], limit, offset });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function createOrUpdatePublisher(id, payload) {
  if (id) {
    const pub = await models.Publisher.findByPk(id);
    if (!pub) throw ApiError.notFound('Publisher not found');
    await pub.update(payload);
    return pub;
  }
  return models.Publisher.create(payload);
}

export async function createOrUpdateCategory(id, payload) {
  if (id) {
    const cat = await models.Category.findByPk(id);
    if (!cat) throw ApiError.notFound('Category not found');
    await cat.update({
      name: payload.name ?? cat.name,
      slug: payload.name ? slugify(payload.name) : cat.slug,
      description: payload.description ?? cat.description,
      parentId: payload.parentId !== undefined ? payload.parentId : cat.parentId,
    });
    return cat;
  }
  return models.Category.create({
    name: payload.name,
    slug: slugify(payload.name) || uniqueSlug(payload.name),
    description: payload.description || null,
    parentId: payload.parentId || null,
  });
}

export async function deleteCategory(id) {
  const booksUsing = await models.Ebook.count({ where: { categoryId: id } });
  if (booksUsing > 0) {
    throw ApiError.conflict('Cannot delete a category that has assigned eBooks');
  }
  const deleted = await models.Category.destroy({ where: { id } });
  if (!deleted) throw ApiError.notFound('Category not found');
  return true;
}

export async function listAdminOrders(query) {
  const { page, limit, offset } = getPagination(query);
  const where = query.status ? { status: query.status } : {};
  const { count, rows } = await models.Order.findAndCountAll({
    where,
    include: [
      {
        model: models.User,
        as: 'user',
        attributes: ['id', 'email'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName', 'phoneNumber'] }],
      },
      {
        model: models.OrderItem,
        as: 'items',
        include: [
          {
            model: models.Ebook,
            as: 'ebook',
            attributes: ['id', 'title', 'slug'],
            include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
          },
        ],
      },
      { model: models.Payment, as: 'payments' },
    ],
    distinct: true,
    order: [['orderedAt', 'DESC']],
    limit,
    offset,
  });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function listAdminPayments(query) {
  const { page, limit, offset } = getPagination(query);
  const where = query.status ? { status: query.status } : {};
  const { count, rows } = await models.Payment.findAndCountAll({
    where,
    include: [
      { model: models.User, as: 'user', attributes: ['id', 'email'] },
      { model: models.Order, as: 'order', attributes: ['id', 'orderNumber', 'invoiceNumber'] },
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function listAdminSubscriptions(query) {
  const { page, limit, offset } = getPagination(query);
  const where = query.status ? { status: query.status } : {};
  const { count, rows } = await models.Subscription.findAndCountAll({
    where,
    include: [
      { model: models.User, as: 'user', attributes: ['id', 'email'] },
      { model: models.SubscriptionPlan, as: 'plan' },
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function listAdminReviews(query) {
  const { page, limit, offset } = getPagination(query);
  const where = query.status ? { moderationStatus: query.status } : {};
  const { count, rows } = await models.Review.findAndCountAll({
    where,
    include: [
      { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug'] },
      { model: models.User, as: 'user', attributes: ['id', 'email'] },
      { model: models.ReviewReport, as: 'reports' },
    ],
    distinct: true,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });
  return { items: rows, pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

export async function moderateReview(reviewId, moderationStatus, actor, req = null) {
  const review = await models.Review.findByPk(reviewId);
  if (!review) throw ApiError.notFound('Review not found');

  await sequelize.transaction(async (t) => {
    await review.update(
      { moderationStatus, moderatedByUserId: actor.sub },
      { transaction: t }
    );
    await recalculateBookRating(review.ebookId, t);
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: `admin.review_${moderationStatus}`,
    entityType: 'review',
    entityId: review.id,
    req,
  });

  return review;
}

export async function resolveReviewReport(reportId, status, actor) {
  const report = await models.ReviewReport.findByPk(reportId);
  if (!report) throw ApiError.notFound('Report not found');
  await report.update({ status, reviewedByUserId: actor.sub });
  return report;
}

export async function getAdvancedAnalytics() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsers,
    newRegistrations,
    totalBooks,
    publishedBooks,
    draftBooks,
    totalAuthors,
    totalPublishers,
    totalOrders,
    paidRevenueRows,
    activeSubscriptions,
    downloadsRows,
    popularBooks,
    popularAuthors,
    popularGenres,
    readingStatsRows,
    peakHoursRows,
  ] = await Promise.all([
    models.User.count(),
    models.User.count({ where: { status: 'active' } }),
    models.User.count({ where: { created_at: { [Op.gte]: thirtyDaysAgo } } }),
    models.Ebook.count(),
    models.Ebook.count({ where: { status: 'published' } }),
    models.Ebook.count({ where: { status: 'draft' } }),
    models.Author.count(),
    models.Publisher.count(),
    models.Order.count(),
    models.Order.findAll({
      where: { status: 'paid' },
      attributes: [[sequelize.fn('SUM', sequelize.col('total_amount')), 'totalRevenue']],
      raw: true,
    }),
    models.Subscription.count({ where: { status: 'active' } }),
    models.Ebook.findAll({
      attributes: [[sequelize.fn('SUM', sequelize.col('downloads_count')), 'totalDownloads']],
      raw: true,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      attributes: ['id', 'title', 'downloadsCount', 'averageRating', 'reviewCount'],
      include: [{ model: models.Author, as: 'author', attributes: ['penName'] }],
      order: [['downloadsCount', 'DESC']],
      limit: 6,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      attributes: [
        'authorId',
        [sequelize.fn('SUM', sequelize.col('downloads_count')), 'downloads'],
        [sequelize.fn('COUNT', sequelize.col('Ebook.id')), 'booksCount'],
      ],
      include: [{ model: models.Author, as: 'author', attributes: ['id', 'penName'] }],
      group: ['authorId', 'author.id'],
      order: [[sequelize.literal('downloads'), 'DESC']],
      limit: 6,
    }),
    models.Ebook.findAll({
      where: { status: 'published' },
      attributes: [
        'categoryId',
        [sequelize.fn('COUNT', sequelize.col('Ebook.id')), 'booksCount'],
        [sequelize.fn('SUM', sequelize.col('downloads_count')), 'downloads'],
      ],
      include: [{ model: models.Category, as: 'category', attributes: ['id', 'name'] }],
      group: ['categoryId', 'category.id'],
      order: [[sequelize.literal('downloads'), 'DESC']],
      limit: 6,
    }),
    models.PersonalLibrary.findAll({
      attributes: ['readingStatus', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['readingStatus'],
      raw: true,
    }),
    models.AuditLog.findAll({
      attributes: [
        [sequelize.fn('HOUR', sequelize.col('created_at')), 'hour'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'events'],
      ],
      group: [sequelize.fn('HOUR', sequelize.col('created_at'))],
      order: [[sequelize.fn('HOUR', sequelize.col('created_at')), 'ASC']],
      raw: true,
    }),
  ]);

  return {
    summary: {
      totalUsers,
      activeUsers,
      newRegistrations30d: newRegistrations,
      totalBooks,
      publishedBooks,
      draftBooks,
      totalAuthors,
      totalPublishers,
      totalOrders,
      revenue: Number(paidRevenueRows[0]?.totalRevenue || 0),
      activeSubscriptions,
      totalDownloads: Number(downloadsRows[0]?.totalDownloads || 0),
    },
    popularBooks,
    popularAuthors,
    popularGenres,
    readingCompletion: readingStatsRows,
    peakUsageHours: peakHoursRows,
  };
}

export async function listAuditLogs(query) {
  const { page, limit, offset } = getPagination(query);
  const where = {};
  if (query.action) where.action = { [Op.like]: `%${query.action}%` };

  const { count, rows } = await models.AuditLog.findAndCountAll({
    where,
    include: [{ model: models.User, as: 'actor', attributes: ['id', 'email'] }],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    items: rows,
    pagination: { total: count, page, limit, totalPages: Math.max(1, Math.ceil(count / limit)) },
  };
}

export async function listSystemSettings() {
  return models.SystemSetting.findAll({ order: [['category', 'ASC'], ['key', 'ASC']] });
}

export async function upsertSystemSetting({ key, category = 'general', valueJson }, actor) {
  const [setting, created] = await models.SystemSetting.findOrCreate({
    where: { key },
    defaults: { key, category, valueJson, updatedByUserId: actor.sub },
  });
  if (!created) {
    await setting.update({ category, valueJson, updatedByUserId: actor.sub });
  }
  return setting;
}

export async function broadcastAnnouncement({ title, message }, actor, req = null) {
  const activeUsers = await models.User.findAll({ where: { status: 'active' }, attributes: ['id'] });
  if (activeUsers.length > 0) {
    await models.Notification.bulkCreate(
      activeUsers.map((u) => ({
        userId: u.id,
        type: 'admin_announcement',
        title,
        message,
        channel: 'in_app',
      }))
    );
  }

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'admin.announcement_broadcast',
    entityType: 'notification',
    req,
    details: { recipientCount: activeUsers.length, title },
  });

  return { recipientCount: activeUsers.length };
}
