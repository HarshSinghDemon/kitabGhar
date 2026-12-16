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
  // 1. Personal library reading shelf status
  await queryInterface.addColumn('personal_libraries', 'reading_status', {
    type: Sequelize.ENUM('want_to_read', 'currently_reading', 'completed'),
    allowNull: false,
    defaultValue: 'want_to_read',
  });

  // 2. Reading progress stats & optimistic concurrency version
  await queryInterface.addColumn('reading_progress', 'total_reading_seconds', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.addColumn('reading_progress', 'last_session_date', {
    type: Sequelize.DATEONLY,
    allowNull: true,
  });
  await queryInterface.addColumn('reading_progress', 'streak_days', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.addColumn('reading_progress', 'version', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 1,
  });

  // 3. book_shares (expiring, permission-based sharing)
  await queryInterface.createTable('book_shares', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    owner_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    shared_with_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    share_token_hash: { type: Sequelize.STRING(255), allowNull: false, unique: true },
    permission: {
      type: Sequelize.ENUM('read_only', 'read_notes', 'collaborate'),
      allowNull: false,
      defaultValue: 'read_notes',
    },
    title: { type: Sequelize.STRING(150), allowNull: true },
    expires_at: { type: Sequelize.DATE, allowNull: false },
    revoked_at: { type: Sequelize.DATE, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('book_shares', ['owner_user_id', 'ebook_id'], {
    name: 'idx_book_shares_owner_ebook',
  });

  // 4. shared_discussions
  await queryInterface.createTable('shared_discussions', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    share_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'book_shares', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    parent_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'shared_discussions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    location_ref: { type: Sequelize.STRING(255), allowNull: true },
    message: { type: Sequelize.TEXT, allowNull: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('shared_discussions', ['ebook_id', 'created_at'], {
    name: 'idx_shared_discussions_ebook_created',
  });

  // 5. Institutional library settings & inventory quantities
  await queryInterface.addColumn('institutions', 'settings_json', {
    type: Sequelize.JSON,
    allowNull: true,
  });

  await queryInterface.addColumn('physical_books', 'total_quantity', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.addColumn('physical_books', 'available_quantity', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  });

  await queryInterface.addColumn('library_transactions', 'notes', {
    type: Sequelize.TEXT,
    allowNull: true,
  });

  await queryInterface.addColumn('library_fines', 'paid_amount', {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  });
  await queryInterface.addColumn('library_fines', 'paid_at', {
    type: Sequelize.DATE,
    allowNull: true,
  });
  await queryInterface.addColumn('library_fines', 'payment_method', {
    type: Sequelize.STRING(40),
    allowNull: true,
  });
  await queryInterface.addColumn('library_fines', 'notes', {
    type: Sequelize.TEXT,
    allowNull: true,
  });

  // 6. notification_preferences
  await queryInterface.createTable('notification_preferences', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    in_app_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    email_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    new_releases: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    recommendations: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    orders_payments: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    subscriptions: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    library_reminders: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    sharing_invites: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    ...timestamps(Sequelize),
  });

  // 7. Support attachments & ticket messages
  await queryInterface.addColumn('support_tickets', 'attachment_path', {
    type: Sequelize.STRING(500),
    allowNull: true,
  });
  await queryInterface.addColumn('support_tickets', 'attachment_name', {
    type: Sequelize.STRING(255),
    allowNull: true,
  });

  await queryInterface.createTable('support_messages', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    ticket_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'support_tickets', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    sender_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    message: { type: Sequelize.TEXT, allowNull: false },
    attachment_path: { type: Sequelize.STRING(500), allowNull: true },
    attachment_name: { type: Sequelize.STRING(255), allowNull: true },
    is_internal: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('support_messages', ['ticket_id', 'created_at'], {
    name: 'idx_support_messages_ticket_created',
  });

  // 8. system_settings
  await queryInterface.createTable('system_settings', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    key: { type: Sequelize.STRING(100), allowNull: false, unique: true },
    category: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'general' },
    value_json: { type: Sequelize.JSON, allowNull: false },
    updated_by_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    ...timestamps(Sequelize),
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('system_settings');
  await queryInterface.dropTable('support_messages');
  await queryInterface.removeColumn('support_tickets', 'attachment_name');
  await queryInterface.removeColumn('support_tickets', 'attachment_path');
  await queryInterface.dropTable('notification_preferences');

  await queryInterface.removeColumn('library_fines', 'notes');
  await queryInterface.removeColumn('library_fines', 'payment_method');
  await queryInterface.removeColumn('library_fines', 'paid_at');
  await queryInterface.removeColumn('library_fines', 'paid_amount');
  await queryInterface.removeColumn('library_transactions', 'notes');
  await queryInterface.removeColumn('physical_books', 'available_quantity');
  await queryInterface.removeColumn('physical_books', 'total_quantity');
  await queryInterface.removeColumn('institutions', 'settings_json');

  await queryInterface.dropTable('shared_discussions');
  await queryInterface.dropTable('book_shares');

  await queryInterface.removeColumn('reading_progress', 'version');
  await queryInterface.removeColumn('reading_progress', 'streak_days');
  await queryInterface.removeColumn('reading_progress', 'last_session_date');
  await queryInterface.removeColumn('reading_progress', 'total_reading_seconds');
  await queryInterface.removeColumn('personal_libraries', 'reading_status');
}
