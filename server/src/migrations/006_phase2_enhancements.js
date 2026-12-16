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
  // 1. Auth token columns on login_credentials
  await queryInterface.addColumn('login_credentials', 'email_verification_token_hash', {
    type: Sequelize.STRING(255),
    allowNull: true,
  });
  await queryInterface.addColumn('login_credentials', 'email_verification_expires_at', {
    type: Sequelize.DATE,
    allowNull: true,
  });
  await queryInterface.addColumn('login_credentials', 'password_reset_token_hash', {
    type: Sequelize.STRING(255),
    allowNull: true,
  });
  await queryInterface.addColumn('login_credentials', 'password_reset_expires_at', {
    type: Sequelize.DATE,
    allowNull: true,
  });

  // 2. Editorial & discovery fields on ebooks
  await queryInterface.addColumn('ebooks', 'summary', {
    type: Sequelize.TEXT,
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'genre', {
    type: Sequelize.STRING(100),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'downloads_count', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.addColumn('ebooks', 'is_featured', {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
  await queryInterface.addColumn('ebooks', 'is_trending', {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
  await queryInterface.addColumn('ebooks', 'is_special_offer', {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });

  await queryInterface.sequelize.query(
    'ALTER TABLE ebooks ADD FULLTEXT INDEX ft_ebooks_search (title, subtitle, genre, summary, description)'
  );

  // 3. Cart quantity, Order invoice/billing, Payment refund/failure tracking
  await queryInterface.addColumn('cart_items', 'quantity', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 1,
  });

  await queryInterface.addColumn('orders', 'invoice_number', {
    type: Sequelize.STRING(40),
    allowNull: true,
    unique: true,
  });
  await queryInterface.addColumn('orders', 'coupon_code', {
    type: Sequelize.STRING(40),
    allowNull: true,
  });
  await queryInterface.addColumn('orders', 'billing_name', {
    type: Sequelize.STRING(120),
    allowNull: true,
  });
  await queryInterface.addColumn('orders', 'billing_email', {
    type: Sequelize.STRING(120),
    allowNull: true,
  });

  await queryInterface.addColumn('payments', 'refund_reason', {
    type: Sequelize.STRING(255),
    allowNull: true,
  });
  await queryInterface.addColumn('payments', 'refunded_at', {
    type: Sequelize.DATE,
    allowNull: true,
  });
  await queryInterface.addColumn('payments', 'failure_reason', {
    type: Sequelize.STRING(255),
    allowNull: true,
  });

  // 4. search_history
  await queryInterface.createTable('search_history', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    query: { type: Sequelize.STRING(255), allowNull: false },
    filters_json: { type: Sequelize.JSON, allowNull: true },
    results_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('search_history', ['user_id', 'created_at'], {
    name: 'idx_search_history_user_created',
  });

  // 5. review_reports
  await queryInterface.createTable('review_reports', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    review_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'reviews', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    reporter_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    reason: { type: Sequelize.STRING(255), allowNull: false },
    status: {
      type: Sequelize.ENUM('open', 'reviewed', 'dismissed'),
      allowNull: false,
      defaultValue: 'open',
    },
    reviewed_by_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('review_reports', {
    fields: ['review_id', 'reporter_user_id'],
    type: 'unique',
    name: 'uq_review_reports_review_reporter',
  });

  // 6. newsletter_subscribers
  await queryInterface.createTable('newsletter_subscribers', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    email: { type: Sequelize.STRING(120), allowNull: false, unique: true },
    status: {
      type: Sequelize.ENUM('subscribed', 'unsubscribed'),
      allowNull: false,
      defaultValue: 'subscribed',
    },
    ...timestamps(Sequelize),
  });

  // 7. contact_messages
  await queryInterface.createTable('contact_messages', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: Sequelize.STRING(120), allowNull: false },
    email: { type: Sequelize.STRING(120), allowNull: false },
    subject: { type: Sequelize.STRING(200), allowNull: false },
    message: { type: Sequelize.TEXT, allowNull: false },
    status: {
      type: Sequelize.ENUM('new', 'in_progress', 'resolved'),
      allowNull: false,
      defaultValue: 'new',
    },
    ...timestamps(Sequelize),
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('contact_messages');
  await queryInterface.dropTable('newsletter_subscribers');
  await queryInterface.dropTable('review_reports');
  await queryInterface.dropTable('search_history');

  await queryInterface.removeColumn('payments', 'failure_reason');
  await queryInterface.removeColumn('payments', 'refunded_at');
  await queryInterface.removeColumn('payments', 'refund_reason');

  await queryInterface.removeColumn('orders', 'billing_email');
  await queryInterface.removeColumn('orders', 'billing_name');
  await queryInterface.removeColumn('orders', 'coupon_code');
  await queryInterface.removeColumn('orders', 'invoice_number');

  await queryInterface.removeColumn('cart_items', 'quantity');

  await queryInterface.sequelize.query('ALTER TABLE ebooks DROP INDEX ft_ebooks_search');
  await queryInterface.removeColumn('ebooks', 'is_special_offer');
  await queryInterface.removeColumn('ebooks', 'is_trending');
  await queryInterface.removeColumn('ebooks', 'is_featured');
  await queryInterface.removeColumn('ebooks', 'downloads_count');
  await queryInterface.removeColumn('ebooks', 'genre');
  await queryInterface.removeColumn('ebooks', 'summary');

  await queryInterface.removeColumn('login_credentials', 'password_reset_expires_at');
  await queryInterface.removeColumn('login_credentials', 'password_reset_token_hash');
  await queryInterface.removeColumn('login_credentials', 'email_verification_expires_at');
  await queryInterface.removeColumn('login_credentials', 'email_verification_token_hash');
}
