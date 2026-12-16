import { DataTypes } from 'sequelize';

export function defineStorefrontModels(sequelize) {
  const CartItem = sequelize.define(
    'CartItem',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    },
    { tableName: 'cart_items' }
  );

  const WishlistItem = sequelize.define(
    'WishlistItem',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
    },
    { tableName: 'wishlist_items' }
  );

  const Order = sequelize.define(
    'Order',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      orderNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'order_number' },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      status: { type: DataTypes.ENUM('pending', 'paid', 'cancelled', 'refunded'), allowNull: false, defaultValue: 'pending' },
      subtotalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'subtotal_amount' },
      discountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'discount_amount' },
      taxAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'tax_amount' },
      totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'total_amount' },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      orderedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'ordered_at' },
      invoiceNumber: { type: DataTypes.STRING(40), allowNull: true, unique: true, field: 'invoice_number' },
      couponCode: { type: DataTypes.STRING(40), allowNull: true, field: 'coupon_code' },
      billingName: { type: DataTypes.STRING(120), allowNull: true, field: 'billing_name' },
      billingEmail: { type: DataTypes.STRING(120), allowNull: true, field: 'billing_email' },
    },
    { tableName: 'orders' }
  );

  const OrderItem = sequelize.define(
    'OrderItem',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'order_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
      quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      lineTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'line_total' },
    },
    { tableName: 'order_items' }
  );

  const SubscriptionPlan = sequelize.define(
    'SubscriptionPlan',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(500), allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      billingCycle: { type: DataTypes.ENUM('monthly', 'quarterly', 'annual'), allowNull: false, defaultValue: 'monthly', field: 'billing_cycle' },
      maxDevices: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 3, field: 'max_devices' },
      offlineDownloadLimit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 10, field: 'offline_download_limit' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'subscription_plans' }
  );

  const Subscription = sequelize.define(
    'Subscription',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      planId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'plan_id' },
      status: { type: DataTypes.ENUM('active', 'past_due', 'cancelled', 'expired'), allowNull: false, defaultValue: 'active' },
      startsAt: { type: DataTypes.DATE, allowNull: false, field: 'starts_at' },
      endsAt: { type: DataTypes.DATE, allowNull: false, field: 'ends_at' },
      autoRenew: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'auto_renew' },
      cancelledAt: { type: DataTypes.DATE, allowNull: true, field: 'cancelled_at' },
    },
    { tableName: 'subscriptions' }
  );

  const Payment = sequelize.define(
    'Payment',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'order_id' },
      subscriptionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'subscription_id' },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      paymentMethod: {
        type: DataTypes.ENUM('card', 'easypaisa', 'jazzcash', 'upi', 'bank_transfer', 'wallet'),
        allowNull: false,
        field: 'payment_method',
      },
      providerReference: { type: DataTypes.STRING(120), allowNull: true, unique: true, field: 'provider_reference' },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      status: { type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'), allowNull: false, defaultValue: 'pending' },
      paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
      metadataJson: { type: DataTypes.JSON, allowNull: true, field: 'metadata_json' },
      refundReason: { type: DataTypes.STRING(255), allowNull: true, field: 'refund_reason' },
      refundedAt: { type: DataTypes.DATE, allowNull: true, field: 'refunded_at' },
      failureReason: { type: DataTypes.STRING(255), allowNull: true, field: 'failure_reason' },
    },
    { tableName: 'payments' }
  );

  const PersonalLibrary = sequelize.define(
    'PersonalLibrary',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      acquisitionType: {
        type: DataTypes.ENUM('purchase', 'subscription', 'free', 'institutional_license'),
        allowNull: false,
        field: 'acquisition_type',
      },
      orderItemId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'order_item_id' },
      subscriptionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'subscription_id' },
      acquiredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'acquired_at' },
      isOfflineCached: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_offline_cached' },
      readingStatus: {
        type: DataTypes.ENUM('want_to_read', 'currently_reading', 'completed'),
        allowNull: false,
        defaultValue: 'want_to_read',
        field: 'reading_status',
      },
    },
    { tableName: 'personal_libraries' }
  );

  const ReadingProgress = sequelize.define(
    'ReadingProgress',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      currentLocation: { type: DataTypes.STRING(255), allowNull: true, field: 'current_location' },
      currentPage: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1, field: 'current_page' },
      totalPages: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'total_pages' },
      progressPercent: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.0, field: 'progress_percent' },
      lastReadAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'last_read_at' },
      syncedAt: { type: DataTypes.DATE, allowNull: true, field: 'synced_at' },
      totalReadingSeconds: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'total_reading_seconds' },
      lastSessionDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'last_session_date' },
      streakDays: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'streak_days' },
      version: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    },
    { tableName: 'reading_progress' }
  );

  const Bookmark = sequelize.define(
    'Bookmark',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      location: { type: DataTypes.STRING(255), allowNull: false },
      pageNumber: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'page_number' },
      label: { type: DataTypes.STRING(150), allowNull: true },
    },
    { tableName: 'bookmarks' }
  );

  const Annotation = sequelize.define(
    'Annotation',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      locationStart: { type: DataTypes.STRING(255), allowNull: false, field: 'location_start' },
      locationEnd: { type: DataTypes.STRING(255), allowNull: true, field: 'location_end' },
      highlightedText: { type: DataTypes.TEXT, allowNull: true, field: 'highlighted_text' },
      note: { type: DataTypes.TEXT, allowNull: true },
      color: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'yellow' },
      visibility: { type: DataTypes.ENUM('private', 'shared_link', 'public'), allowNull: false, defaultValue: 'private' },
    },
    { tableName: 'annotations' }
  );

  const Review = sequelize.define(
    'Review',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      rating: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { min: 1, max: 5 } },
      title: { type: DataTypes.STRING(150), allowNull: true },
      comment: { type: DataTypes.TEXT, allowNull: true },
      moderationStatus: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'approved',
        field: 'moderation_status',
      },
      moderatedByUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'moderated_by_user_id' },
    },
    { tableName: 'reviews' }
  );

  const ReviewReport = sequelize.define(
    'ReviewReport',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      reviewId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'review_id' },
      reporterUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'reporter_user_id' },
      reason: { type: DataTypes.STRING(255), allowNull: false },
      status: { type: DataTypes.ENUM('open', 'reviewed', 'dismissed'), allowNull: false, defaultValue: 'open' },
      reviewedByUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'reviewed_by_user_id' },
    },
    { tableName: 'review_reports' }
  );

  const SearchHistory = sequelize.define(
    'SearchHistory',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      query: { type: DataTypes.STRING(255), allowNull: false },
      filtersJson: { type: DataTypes.JSON, allowNull: true, field: 'filters_json' },
      resultsCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'results_count' },
    },
    { tableName: 'search_history' }
  );

  const BookShare = sequelize.define(
    'BookShare',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      ownerUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'owner_user_id' },
      sharedWithUserId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'shared_with_user_id' },
      shareTokenHash: { type: DataTypes.STRING(255), allowNull: false, unique: true, field: 'share_token_hash' },
      permission: { type: DataTypes.ENUM('read_only', 'read_notes', 'collaborate'), allowNull: false, defaultValue: 'read_notes' },
      title: { type: DataTypes.STRING(150), allowNull: true },
      expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
      revokedAt: { type: DataTypes.DATE, allowNull: true, field: 'revoked_at' },
    },
    { tableName: 'book_shares' }
  );

  const SharedDiscussion = sequelize.define(
    'SharedDiscussion',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      ebookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'ebook_id' },
      shareId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'share_id' },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      parentId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'parent_id' },
      locationRef: { type: DataTypes.STRING(255), allowNull: true, field: 'location_ref' },
      message: { type: DataTypes.TEXT, allowNull: false },
    },
    { tableName: 'shared_discussions' }
  );

  return {
    CartItem,
    WishlistItem,
    Order,
    OrderItem,
    SubscriptionPlan,
    Subscription,
    Payment,
    PersonalLibrary,
    ReadingProgress,
    Bookmark,
    Annotation,
    Review,
    ReviewReport,
    SearchHistory,
    BookShare,
    SharedDiscussion,
  };
}
