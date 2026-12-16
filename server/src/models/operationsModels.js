import { DataTypes } from 'sequelize';

export function defineOperationsModels(sequelize) {
  const Notification = sequelize.define(
    'Notification',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      type: { type: DataTypes.STRING(60), allowNull: false },
      title: { type: DataTypes.STRING(150), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      channel: { type: DataTypes.ENUM('in_app', 'email', 'both'), allowNull: false, defaultValue: 'in_app' },
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_read' },
      readAt: { type: DataTypes.DATE, allowNull: true, field: 'read_at' },
      metadataJson: { type: DataTypes.JSON, allowNull: true, field: 'metadata_json' },
    },
    { tableName: 'notifications' }
  );

  const AuditLog = sequelize.define(
    'AuditLog',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      actorUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'actor_user_id' },
      action: { type: DataTypes.STRING(100), allowNull: false },
      entityType: { type: DataTypes.STRING(80), allowNull: false, field: 'entity_type' },
      entityId: { type: DataTypes.STRING(60), allowNull: true, field: 'entity_id' },
      ipAddress: { type: DataTypes.STRING(45), allowNull: true, field: 'ip_address' },
      userAgent: { type: DataTypes.STRING(255), allowNull: true, field: 'user_agent' },
      detailsJson: { type: DataTypes.JSON, allowNull: true, field: 'details_json' },
    },
    { tableName: 'audit_logs' }
  );

  const SupportTicket = sequelize.define(
    'SupportTicket',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      ticketNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'ticket_number' },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      assignedAdminId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'assigned_admin_id' },
      subject: { type: DataTypes.STRING(200), allowNull: false },
      category: {
        type: DataTypes.ENUM('account', 'payment', 'ebook_reader', 'institutional_library', 'technical', 'other'),
        allowNull: false,
        defaultValue: 'other',
      },
      priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), allowNull: false, defaultValue: 'medium' },
      status: { type: DataTypes.ENUM('open', 'in_progress', 'resolved', 'closed'), allowNull: false, defaultValue: 'open' },
      description: { type: DataTypes.TEXT, allowNull: false },
      resolutionNotes: { type: DataTypes.TEXT, allowNull: true, field: 'resolution_notes' },
      attachmentPath: { type: DataTypes.STRING(500), allowNull: true, field: 'attachment_path' },
      attachmentName: { type: DataTypes.STRING(255), allowNull: true, field: 'attachment_name' },
    },
    { tableName: 'support_tickets' }
  );

  const SupportMessage = sequelize.define(
    'SupportMessage',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      ticketId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ticket_id' },
      senderUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'sender_user_id' },
      message: { type: DataTypes.TEXT, allowNull: false },
      attachmentPath: { type: DataTypes.STRING(500), allowNull: true, field: 'attachment_path' },
      attachmentName: { type: DataTypes.STRING(255), allowNull: true, field: 'attachment_name' },
      isInternal: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_internal' },
    },
    { tableName: 'support_messages' }
  );

  const NotificationPreference = sequelize.define(
    'NotificationPreference',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      inAppEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'in_app_enabled' },
      emailEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'email_enabled' },
      newReleases: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'new_releases' },
      recommendations: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      ordersPayments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'orders_payments' },
      subscriptions: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      libraryReminders: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'library_reminders' },
      sharingInvites: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'sharing_invites' },
    },
    { tableName: 'notification_preferences' }
  );

  const SystemSetting = sequelize.define(
    'SystemSetting',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      category: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'general' },
      valueJson: { type: DataTypes.JSON, allowNull: false, field: 'value_json' },
      updatedByUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'updated_by_user_id' },
    },
    { tableName: 'system_settings' }
  );

  const NewsletterSubscriber = sequelize.define(
    'NewsletterSubscriber',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
      status: { type: DataTypes.ENUM('subscribed', 'unsubscribed'), allowNull: false, defaultValue: 'subscribed' },
    },
    { tableName: 'newsletter_subscribers' }
  );

  const ContactMessage = sequelize.define(
    'ContactMessage',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(120), allowNull: false, validate: { isEmail: true } },
      subject: { type: DataTypes.STRING(200), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      status: { type: DataTypes.ENUM('new', 'in_progress', 'resolved'), allowNull: false, defaultValue: 'new' },
    },
    { tableName: 'contact_messages' }
  );

  return {
    Notification,
    NotificationPreference,
    AuditLog,
    SupportTicket,
    SupportMessage,
    SystemSetting,
    NewsletterSubscriber,
    ContactMessage,
  };
}
