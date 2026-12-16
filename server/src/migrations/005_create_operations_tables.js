const timestamps = (Sequelize) => ({
  created_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
  updated_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
  },
});

export async function up({ context: queryInterface, Sequelize }) {
  // 1. notifications
  await queryInterface.createTable('notifications', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    type: { type: Sequelize.STRING(60), allowNull: false },
    title: { type: Sequelize.STRING(150), allowNull: false },
    message: { type: Sequelize.TEXT, allowNull: false },
    channel: {
      type: Sequelize.ENUM('in_app', 'email', 'both'),
      allowNull: false,
      defaultValue: 'in_app',
    },
    is_read: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    read_at: { type: Sequelize.DATE, allowNull: true },
    metadata_json: { type: Sequelize.JSON, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('notifications', ['user_id', 'is_read'], {
    name: 'idx_notifications_user_read',
  });

  // 2. audit_logs
  await queryInterface.createTable('audit_logs', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    actor_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    action: { type: Sequelize.STRING(100), allowNull: false },
    entity_type: { type: Sequelize.STRING(80), allowNull: false },
    entity_id: { type: Sequelize.STRING(60), allowNull: true },
    ip_address: { type: Sequelize.STRING(45), allowNull: true },
    user_agent: { type: Sequelize.STRING(255), allowNull: true },
    details_json: { type: Sequelize.JSON, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('audit_logs', ['entity_type', 'entity_id'], {
    name: 'idx_audit_logs_entity',
  });
  await queryInterface.addIndex('audit_logs', ['actor_user_id'], {
    name: 'idx_audit_logs_actor',
  });

  // 3. support_tickets
  await queryInterface.createTable('support_tickets', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    ticket_number: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    assigned_admin_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    subject: { type: Sequelize.STRING(200), allowNull: false },
    category: {
      type: Sequelize.ENUM('account', 'payment', 'ebook_reader', 'institutional_library', 'technical', 'other'),
      allowNull: false,
      defaultValue: 'other',
    },
    priority: {
      type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
    },
    status: {
      type: Sequelize.ENUM('open', 'in_progress', 'resolved', 'closed'),
      allowNull: false,
      defaultValue: 'open',
    },
    description: { type: Sequelize.TEXT, allowNull: false },
    resolution_notes: { type: Sequelize.TEXT, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('support_tickets', ['user_id', 'status'], {
    name: 'idx_support_tickets_user_status',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('support_tickets');
  await queryInterface.dropTable('audit_logs');
  await queryInterface.dropTable('notifications');
}
