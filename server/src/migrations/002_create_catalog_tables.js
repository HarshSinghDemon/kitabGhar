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
  // 1. authors
  await queryInterface.createTable('authors', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    pen_name: { type: Sequelize.STRING(120), allowNull: false },
    biography: { type: Sequelize.TEXT, allowNull: true },
    website: { type: Sequelize.STRING(255), allowNull: true },
    verified: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('authors', ['pen_name'], { name: 'idx_authors_pen_name' });

  // 2. publishers
  await queryInterface.createTable('publishers', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    name: { type: Sequelize.STRING(150), allowNull: false },
    imprint: { type: Sequelize.STRING(150), allowNull: true },
    contact_email: { type: Sequelize.STRING(120), allowNull: true },
    website: { type: Sequelize.STRING(255), allowNull: true },
    verified: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('publishers', ['name'], { name: 'idx_publishers_name' });

  // 3. categories (preserves & expands PDF Categories table)
  await queryInterface.createTable('categories', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    parent_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'categories', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    name: { type: Sequelize.STRING(100), allowNull: false, unique: true },
    slug: { type: Sequelize.STRING(120), allowNull: false, unique: true },
    description: { type: Sequelize.STRING(500), allowNull: true },
    ...timestamps(Sequelize),
  });

  // 4. ebooks (preserves & expands PDF Ebooks table)
  await queryInterface.createTable('ebooks', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    title: { type: Sequelize.STRING(255), allowNull: false },
    slug: { type: Sequelize.STRING(280), allowNull: false, unique: true },
    subtitle: { type: Sequelize.STRING(255), allowNull: true },
    isbn: { type: Sequelize.STRING(20), allowNull: true, unique: true },
    description: { type: Sequelize.TEXT, allowNull: true },
    language: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'English' },
    page_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
    edition: { type: Sequelize.STRING(40), allowNull: true },
    price: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    discount_price: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
    currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'INR' },
    status: {
      type: Sequelize.ENUM('draft', 'published', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    },
    drm_protected: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    cover_image_url: { type: Sequelize.STRING(500), allowNull: true },
    author_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'authors', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    publisher_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'publishers', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    category_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'categories', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    published_at: { type: Sequelize.DATE, allowNull: true },
    average_rating: { type: Sequelize.DECIMAL(3, 2), allowNull: false, defaultValue: 0.0 },
    review_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('ebooks', ['title'], { name: 'idx_ebooks_title' });
  await queryInterface.addIndex('ebooks', ['author_id'], { name: 'idx_ebooks_author_id' });
  await queryInterface.addIndex('ebooks', ['category_id'], { name: 'idx_ebooks_category_id' });
  await queryInterface.addIndex('ebooks', ['status'], { name: 'idx_ebooks_status' });

  // 5. ebook_files (PDF, EPUB, MOBI support + DRM/encryption metadata)
  await queryInterface.createTable('ebook_files', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    format: { type: Sequelize.ENUM('pdf', 'epub', 'mobi'), allowNull: false },
    storage_path: { type: Sequelize.STRING(500), allowNull: false },
    file_size_bytes: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
    checksum_sha256: { type: Sequelize.STRING(64), allowNull: false },
    encryption_key_ref: { type: Sequelize.STRING(120), allowNull: true },
    is_sample: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    uploaded_by_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('ebook_files', {
    fields: ['ebook_id', 'format', 'is_sample'],
    type: 'unique',
    name: 'uq_ebook_files_ebook_format_sample',
  });

  // 6. tags
  await queryInterface.createTable('tags', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: Sequelize.STRING(60), allowNull: false, unique: true },
    slug: { type: Sequelize.STRING(80), allowNull: false, unique: true },
    ...timestamps(Sequelize),
  });

  // 7. ebook_tags
  await queryInterface.createTable('ebook_tags', {
    ebook_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: { model: 'ebooks', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    tag_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: { model: 'tags', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ...timestamps(Sequelize),
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('ebook_tags');
  await queryInterface.dropTable('tags');
  await queryInterface.dropTable('ebook_files');
  await queryInterface.dropTable('ebooks');
  await queryInterface.dropTable('categories');
  await queryInterface.dropTable('publishers');
  await queryInterface.dropTable('authors');
}
