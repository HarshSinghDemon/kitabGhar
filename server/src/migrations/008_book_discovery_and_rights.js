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
  await queryInterface.addColumn('ebooks', 'isbn_10', {
    type: Sequelize.STRING(20),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'isbn_13', {
    type: Sequelize.STRING(20),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'provider', {
    type: Sequelize.ENUM('local', 'google_books', 'open_library', 'gutendex'),
    allowNull: false,
    defaultValue: 'local',
  });
  await queryInterface.addColumn('ebooks', 'provider_id', {
    type: Sequelize.STRING(120),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'source_url', {
    type: Sequelize.STRING(600),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'preview_url', {
    type: Sequelize.STRING(600),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'access_status', {
    type: Sequelize.ENUM(
      'catalog_only',
      'preview_available',
      'free_authorized',
      'purchased',
      'subscription',
      'licensed',
      'pending_verification',
      'approved',
      'unavailable'
    ),
    allowNull: false,
    defaultValue: 'approved',
  });
  await queryInterface.addColumn('ebooks', 'rights_status', {
    type: Sequelize.STRING(120),
    allowNull: false,
    defaultValue: 'authorized',
  });
  await queryInterface.addColumn('ebooks', 'license_info', {
    type: Sequelize.STRING(500),
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'subjects_json', {
    type: Sequelize.JSON,
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'metadata_json', {
    type: Sequelize.JSON,
    allowNull: true,
  });
  await queryInterface.addColumn('ebooks', 'publication_year', {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: true,
  });

  await queryInterface.addIndex('ebooks', ['isbn_13'], { name: 'idx_ebooks_isbn13' });
  await queryInterface.addIndex('ebooks', ['isbn_10'], { name: 'idx_ebooks_isbn10' });
  await queryInterface.addIndex('ebooks', ['provider', 'provider_id'], {
    name: 'idx_ebooks_provider_pid',
  });

  await queryInterface.createTable('book_import_batches', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    requested_by_user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    provider: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'all' },
    status: {
      type: Sequelize.ENUM('queued', 'processing', 'completed', 'partial_failure', 'failed'),
      allowNull: false,
      defaultValue: 'queued',
    },
    total_items: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    processed_items: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    imported_items: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    skipped_duplicates: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    failed_items: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    items_json: { type: Sequelize.JSON, allowNull: false },
    results_json: { type: Sequelize.JSON, allowNull: true },
    ...timestamps(Sequelize),
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('book_import_batches');
  await queryInterface.removeIndex('ebooks', 'idx_ebooks_provider_pid');
  await queryInterface.removeIndex('ebooks', 'idx_ebooks_isbn10');
  await queryInterface.removeIndex('ebooks', 'idx_ebooks_isbn13');
  for (const col of [
    'publication_year',
    'metadata_json',
    'subjects_json',
    'license_info',
    'rights_status',
    'access_status',
    'preview_url',
    'source_url',
    'provider_id',
    'provider',
    'isbn_13',
    'isbn_10',
  ]) {
    await queryInterface.removeColumn('ebooks', col);
  }
}
