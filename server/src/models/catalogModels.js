import { DataTypes } from 'sequelize';

export function defineCatalogModels(sequelize) {
  const Author = sequelize.define(
    'Author',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, unique: true, field: 'user_id' },
      penName: { type: DataTypes.STRING(120), allowNull: false, field: 'pen_name' },
      biography: { type: DataTypes.TEXT, allowNull: true },
      website: { type: DataTypes.STRING(255), allowNull: true },
      verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'authors' }
  );

  const Publisher = sequelize.define(
    'Publisher',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, unique: true, field: 'user_id' },
      name: { type: DataTypes.STRING(150), allowNull: false },
      imprint: { type: DataTypes.STRING(150), allowNull: true },
      contactEmail: { type: DataTypes.STRING(120), allowNull: true, field: 'contact_email' },
      website: { type: DataTypes.STRING(255), allowNull: true },
      verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'publishers' }
  );

  const Category = sequelize.define(
    'Category',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      parentId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'parent_id' },
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(500), allowNull: true },
    },
    { tableName: 'categories' }
  );

  const Ebook = sequelize.define(
    'Ebook',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      title: { type: DataTypes.STRING(255), allowNull: false },
      slug: { type: DataTypes.STRING(280), allowNull: false, unique: true },
      subtitle: { type: DataTypes.STRING(255), allowNull: true },
      isbn: { type: DataTypes.STRING(20), allowNull: true, unique: true },
      genre: { type: DataTypes.STRING(100), allowNull: true },
      summary: { type: DataTypes.TEXT, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      language: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'English' },
      pageCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'page_count' },
      edition: { type: DataTypes.STRING(40), allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
      discountPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'discount_price' },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      status: { type: DataTypes.ENUM('draft', 'published', 'archived'), allowNull: false, defaultValue: 'draft' },
      drmProtected: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'drm_protected' },
      coverImageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'cover_image_url' },
      authorId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'author_id' },
      publisherId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'publisher_id' },
      categoryId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'category_id' },
      publishedAt: { type: DataTypes.DATE, allowNull: true, field: 'published_at' },
      averageRating: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 0.0, field: 'average_rating' },
      reviewCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'review_count' },
      downloadsCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'downloads_count' },
      isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_featured' },
      isTrending: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_trending' },
      isSpecialOffer: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_special_offer' },
      isbn10: { type: DataTypes.STRING(20), allowNull: true, field: 'isbn_10' },
      isbn13: { type: DataTypes.STRING(20), allowNull: true, field: 'isbn_13' },
      provider: {
        type: DataTypes.ENUM('local', 'google_books', 'open_library', 'gutendex'),
        allowNull: false,
        defaultValue: 'local',
      },
      providerId: { type: DataTypes.STRING(120), allowNull: true, field: 'provider_id' },
      sourceUrl: { type: DataTypes.STRING(600), allowNull: true, field: 'source_url' },
      previewUrl: { type: DataTypes.STRING(600), allowNull: true, field: 'preview_url' },
      accessStatus: {
        type: DataTypes.ENUM(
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
        field: 'access_status',
      },
      rightsStatus: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'authorized', field: 'rights_status' },
      licenseInfo: { type: DataTypes.STRING(500), allowNull: true, field: 'license_info' },
      subjectsJson: { type: DataTypes.JSON, allowNull: true, field: 'subjects_json' },
      metadataJson: { type: DataTypes.JSON, allowNull: true, field: 'metadata_json' },
      publicationYear: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'publication_year' },
    },
    { tableName: 'ebooks' }
  );

  const EbookFile = sequelize.define(
    'EbookFile',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      format: { type: DataTypes.ENUM('pdf', 'epub', 'mobi'), allowNull: false },
      storagePath: { type: DataTypes.STRING(500), allowNull: false, field: 'storage_path' },
      fileSizeBytes: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'file_size_bytes' },
      checksumSha256: { type: DataTypes.STRING(64), allowNull: false, field: 'checksum_sha256' },
      encryptionKeyRef: { type: DataTypes.STRING(120), allowNull: true, field: 'encryption_key_ref' },
      isSample: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_sample' },
      uploadedByUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'uploaded_by_user_id' },
    },
    { tableName: 'ebook_files' }
  );

  const Tag = sequelize.define(
    'Tag',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    },
    { tableName: 'tags' }
  );

  const EbookTag = sequelize.define(
    'EbookTag',
    {
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, field: 'ebook_id' },
      tagId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, field: 'tag_id' },
    },
    { tableName: 'ebook_tags' }
  );

  const BookImportBatch = sequelize.define(
    'BookImportBatch',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      requestedByUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'requested_by_user_id' },
      provider: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'all' },
      status: {
        type: DataTypes.ENUM('queued', 'processing', 'completed', 'partial_failure', 'failed'),
        allowNull: false,
        defaultValue: 'queued',
      },
      totalItems: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'total_items' },
      processedItems: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'processed_items' },
      importedItems: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'imported_items' },
      skippedDuplicates: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'skipped_duplicates' },
      failedItems: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'failed_items' },
      itemsJson: { type: DataTypes.JSON, allowNull: false, field: 'items_json' },
      resultsJson: { type: DataTypes.JSON, allowNull: true, field: 'results_json' },
    },
    { tableName: 'book_import_batches' }
  );

  return { Author, Publisher, Category, Ebook, EbookFile, Tag, EbookTag, BookImportBatch };
}
