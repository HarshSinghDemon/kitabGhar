import crypto from 'node:crypto';
import path from 'node:path';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';

export async function createSupportTicket(userId, payload, file = null, req = null) {
  const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const relativePath = file ? path.relative(env.uploads.dir, file.path).replace(/\\/g, '/') : null;

  const ticket = await sequelize.transaction(async (t) => {
    const created = await models.SupportTicket.create(
      {
        ticketNumber,
        userId,
        subject: payload.subject,
        category: payload.category || 'other',
        priority: payload.priority || 'medium',
        status: 'open',
        description: payload.description,
        attachmentPath: relativePath,
        attachmentName: file?.originalname || null,
      },
      { transaction: t }
    );

    await models.SupportMessage.create(
      {
        ticketId: created.id,
        senderUserId: userId,
        message: payload.description,
        attachmentPath: relativePath,
        attachmentName: file?.originalname || null,
      },
      { transaction: t }
    );

    return created;
  });

  await recordAuditLog({
    actorUserId: userId,
    action: 'support.ticket_created',
    entityType: 'support_ticket',
    entityId: ticket.id,
    req,
  });

  return ticket;
}

export async function listUserTickets(userId) {
  return models.SupportTicket.findAll({
    where: { userId },
    include: [{ model: models.SupportMessage, as: 'messages' }],
    order: [['updated_at', 'DESC']],
  });
}

export async function getTicketDetail(ticketId, actor) {
  const ticket = await models.SupportTicket.findByPk(ticketId, {
    include: [
      {
        model: models.User,
        as: 'requester',
        attributes: ['id', 'email'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
      },
      {
        model: models.User,
        as: 'assignedAdmin',
        attributes: ['id', 'email'],
      },
      {
        model: models.SupportMessage,
        as: 'messages',
        include: [
          {
            model: models.User,
            as: 'sender',
            attributes: ['id', 'email'],
            include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
          },
        ],
      },
    ],
    order: [[{ model: models.SupportMessage, as: 'messages' }, 'created_at', 'ASC']],
  });

  if (!ticket) throw ApiError.notFound('Support ticket not found');
  if (actor.role !== 'admin' && ticket.userId !== actor.sub) {
    throw ApiError.forbidden('Access Denied');
  }

  return ticket;
}

export async function replyToTicket(ticketId, actor, message, file = null) {
  const ticket = await models.SupportTicket.findByPk(ticketId);
  if (!ticket) throw ApiError.notFound('Support ticket not found');
  if (actor.role !== 'admin' && ticket.userId !== actor.sub) {
    throw ApiError.forbidden('Access Denied');
  }

  const relativePath = file ? path.relative(env.uploads.dir, file.path).replace(/\\/g, '/') : null;

  const reply = await models.SupportMessage.create({
    ticketId: ticket.id,
    senderUserId: actor.sub,
    message,
    attachmentPath: relativePath,
    attachmentName: file?.originalname || null,
  });

  if (actor.role === 'admin' && ticket.status === 'open') {
    await ticket.update({ status: 'in_progress' });
  }

  await models.Notification.create({
    userId: actor.role === 'admin' ? ticket.userId : ticket.assignedAdminId || ticket.userId,
    type: 'support_reply',
    title: `Update on Ticket ${ticket.ticketNumber}`,
    message: `New reply posted on "${ticket.subject}".`,
    channel: 'in_app',
    metadataJson: { ticketId: ticket.id },
  });

  return reply;
}

export async function listAllTicketsAdmin(query = {}) {
  const where = {};
  if (query.status) where.status = query.status;
  return models.SupportTicket.findAll({
    where,
    include: [
      { model: models.User, as: 'requester', attributes: ['id', 'email'] },
      { model: models.User, as: 'assignedAdmin', attributes: ['id', 'email'] },
    ],
    order: [['updated_at', 'DESC']],
  });
}

export async function updateTicketAdmin(ticketId, payload, actor, req = null) {
  const ticket = await models.SupportTicket.findByPk(ticketId);
  if (!ticket) throw ApiError.notFound('Support ticket not found');

  await ticket.update({
    ...(payload.status ? { status: payload.status } : {}),
    ...(payload.assignedAdminId !== undefined ? { assignedAdminId: payload.assignedAdminId } : {}),
    ...(payload.resolutionNotes !== undefined ? { resolutionNotes: payload.resolutionNotes } : {}),
  });

  await models.Notification.create({
    userId: ticket.userId,
    type: 'support_status',
    title: `Ticket ${ticket.ticketNumber} Updated`,
    message: `Status changed to ${ticket.status}.`,
    channel: 'in_app',
    metadataJson: { ticketId: ticket.id },
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'admin.support_ticket_updated',
    entityType: 'support_ticket',
    entityId: ticket.id,
    req,
    details: payload,
  });

  return ticket;
}
