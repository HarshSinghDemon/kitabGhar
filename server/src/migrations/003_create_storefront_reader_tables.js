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
  // 1. cart_items
  await queryInterface.createTable('cart_items', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('cart_items', {
    fields: ['user_id', 'ebook_id'],
    type: 'unique',
    name: 'uq_cart_items_user_ebook',
  });

  // 2. wishlist_items
  await queryInterface.createTable('wishlist_items', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('wishlist_items', {
    fields: ['user_id', 'ebook_id'],
    type: 'unique',
    name: 'uq_wishlist_items_user_ebook',
  });

  // 3. orders (digital storefront orders; preserves PDF Context Diagram + Exp 5 prototype)
  await queryInterface.createTable('orders', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    order_number: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    status: {
      type: Sequelize.ENUM('pending', 'paid', 'cancelled', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    subtotal_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    discount_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    tax_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    total_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'INR' },
    ordered_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('orders', ['user_id', 'status'], { name: 'idx_orders_user_status' });

  // 4. order_items
  await queryInterface.createTable('order_items', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    order_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'orders', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    unit_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
    quantity: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    line_total: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('order_items', ['order_id'], { name: 'idx_order_items_order_id' });

  // 5. subscription_plans
  await queryInterface.createTable('subscription_plans', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: Sequelize.STRING(80), allowNull: false, unique: true },
    slug: { type: Sequelize.STRING(80), allowNull: false, unique: true },
    description: { type: Sequelize.STRING(500), allowNull: true },
    price: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'INR' },
    billing_cycle: {
      type: Sequelize.ENUM('monthly', 'quarterly', 'annual'),
      allowNull: false,
      defaultValue: 'monthly',
    },
    max_devices: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 3 },
    offline_download_limit: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 10 },
    is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    ...timestamps(Sequelize),
  });

  // 6. subscriptions
  await queryInterface.createTable('subscriptions', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    plan_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'subscription_plans', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    status: {
      type: Sequelize.ENUM('active', 'past_due', 'cancelled', 'expired'),
      allowNull: false,
      defaultValue: 'active',
    },
    starts_at: { type: Sequelize.DATE, allowNull: false },
    ends_at: { type: Sequelize.DATE, allowNull: false },
    auto_renew: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    cancelled_at: { type: Sequelize.DATE, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('subscriptions', ['user_id', 'status'], { name: 'idx_subscriptions_user_status' });

  // 7. payments
  await queryInterface.createTable('payments', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    order_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'orders', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    subscription_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'subscriptions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    payment_method: {
      type: Sequelize.ENUM('card', 'easypaisa', 'jazzcash', 'upi', 'bank_transfer', 'wallet'),
      allowNull: false,
    },
    provider_reference: { type: Sequelize.STRING(120), allowNull: true, unique: true },
    amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
    currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'INR' },
    status: {
      type: Sequelize.ENUM('pending', 'completed', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    paid_at: { type: Sequelize.DATE, allowNull: true },
    metadata_json: { type: Sequelize.JSON, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('payments', ['user_id', 'status'], { name: 'idx_payments_user_status' });

  // 8. personal_libraries
  await queryInterface.createTable('personal_libraries', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    acquisition_type: {
      type: Sequelize.ENUM('purchase', 'subscription', 'free', 'institutional_license'),
      allowNull: false,
    },
    order_item_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'order_items', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    subscription_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'subscriptions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    acquired_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    is_offline_cached: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('personal_libraries', {
    fields: ['user_id', 'ebook_id'],
    type: 'unique',
    name: 'uq_personal_libraries_user_ebook',
  });

  // 9. reading_progress
  await queryInterface.createTable('reading_progress', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    current_location: { type: Sequelize.STRING(255), allowNull: true },
    current_page: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    total_pages: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
    progress_percent: { type: Sequelize.DECIMAL(5, 2), allowNull: false, defaultValue: 0.0 },
    last_read_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    synced_at: { type: Sequelize.DATE, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('reading_progress', {
    fields: ['user_id', 'ebook_id'],
    type: 'unique',
    name: 'uq_reading_progress_user_ebook',
  });

  // 10. bookmarks
  await queryInterface.createTable('bookmarks', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    location: { type: Sequelize.STRING(255), allowNull: false },
    page_number: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
    label: { type: Sequelize.STRING(150), allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('bookmarks', ['user_id', 'ebook_id'], { name: 'idx_bookmarks_user_ebook' });

  // 11. annotations
  await queryInterface.createTable('annotations', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    location_start: { type: Sequelize.STRING(255), allowNull: false },
    location_end: { type: Sequelize.STRING(255), allowNull: true },
    highlighted_text: { type: Sequelize.TEXT, allowNull: true },
    note: { type: Sequelize.TEXT, allowNull: true },
    color: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'yellow' },
    visibility: {
      type: Sequelize.ENUM('private', 'shared_link', 'public'),
      allowNull: false,
      defaultValue: 'private',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('annotations', ['user_id', 'ebook_id'], { name: 'idx_annotations_user_ebook' });

  // 12. reviews
  await queryInterface.createTable('reviews', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    rating: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false },
    title: { type: Sequelize.STRING(150), allowNull: true },
    comment: { type: Sequelize.TEXT, allowNull: true },
    moderation_status: {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
    },
    moderated_by_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('reviews', {
    fields: ['user_id', 'ebook_id'],
    type: 'unique',
    name: 'uq_reviews_user_ebook',
  });
  await queryInterface.addIndex('reviews', ['ebook_id', 'moderation_status'], { name: 'idx_reviews_ebook_status' });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('reviews');
  await queryInterface.dropTable('annotations');
  await queryInterface.dropTable('bookmarks');
  await queryInterface.dropTable('reading_progress');
  await queryInterface.dropTable('personal_libraries');
  await queryInterface.dropTable('payments');
  await queryInterface.dropTable('subscriptions');
  await queryInterface.dropTable('subscription_plans');
  await queryInterface.dropTable('order_items');
  await queryInterface.dropTable('orders');
  await queryInterface.dropTable('wishlist_items');
  await queryInterface.dropTable('cart_items');
}
