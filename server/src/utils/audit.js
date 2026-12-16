import models from '../models/index.js';

export async function recordAuditLog({
  actorUserId = null,
  action,
  entityType,
  entityId = null,
  req = null,
  details = null,
}) {
  try {
    await models.AuditLog.create({
      actorUserId,
      action,
      entityType,
      entityId: entityId !== null && entityId !== undefined ? String(entityId) : null,
      ipAddress: req?.ip || null,
      userAgent: req?.get?.('user-agent')?.slice(0, 250) || null,
      detailsJson: details,
    });
  } catch (err) {
    console.warn('[AuditLog] Failed to record event:', err.message);
  }
}

export default recordAuditLog;
