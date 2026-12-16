import sequelize from '../database/sequelize.js';
import { defineCatalogModels } from './catalogModels.js';
import { defineIamModels } from './iamModels.js';
import { defineLibraryModels } from './libraryModels.js';
import { defineOperationsModels } from './operationsModels.js';
import { defineStorefrontModels } from './storefrontModels.js';

const iam = defineIamModels(sequelize);
const catalog = defineCatalogModels(sequelize);
const storefront = defineStorefrontModels(sequelize);
const library = defineLibraryModels(sequelize);
const operations = defineOperationsModels(sequelize);

const models = {
  ...iam,
  ...catalog,
  ...storefront,
  ...library,
  ...operations,
};

// --- IAM Associations ---
models.Role.belongsToMany(models.Permission, {
  through: models.RolePermission,
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions',
});
models.Permission.belongsToMany(models.Role, {
  through: models.RolePermission,
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles',
});

models.Role.hasMany(models.User, { foreignKey: 'role_id', as: 'users' });
models.User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });

models.User.hasOne(models.CustomerProfile, { foreignKey: 'user_id', as: 'profile' });
models.CustomerProfile.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.User.hasOne(models.LoginCredential, { foreignKey: 'user_id', as: 'credential' });
models.LoginCredential.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

// --- Catalog Associations ---
models.User.hasOne(models.Author, { foreignKey: 'user_id', as: 'authorProfile' });
models.Author.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.User.hasOne(models.Publisher, { foreignKey: 'user_id', as: 'publisherProfile' });
models.Publisher.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.Category.hasMany(models.Category, { foreignKey: 'parent_id', as: 'subcategories' });
models.Category.belongsTo(models.Category, { foreignKey: 'parent_id', as: 'parent' });

models.Author.hasMany(models.Ebook, { foreignKey: 'author_id', as: 'ebooks' });
models.Ebook.belongsTo(models.Author, { foreignKey: 'author_id', as: 'author' });

models.Publisher.hasMany(models.Ebook, { foreignKey: 'publisher_id', as: 'ebooks' });
models.Ebook.belongsTo(models.Publisher, { foreignKey: 'publisher_id', as: 'publisher' });

models.Category.hasMany(models.Ebook, { foreignKey: 'category_id', as: 'ebooks' });
models.Ebook.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });

models.Ebook.hasMany(models.EbookFile, { foreignKey: 'ebook_id', as: 'files' });
models.EbookFile.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.Ebook.belongsToMany(models.Tag, {
  through: models.EbookTag,
  foreignKey: 'ebook_id',
  otherKey: 'tag_id',
  as: 'tags',
});
models.Tag.belongsToMany(models.Ebook, {
  through: models.EbookTag,
  foreignKey: 'tag_id',
  otherKey: 'ebook_id',
  as: 'ebooks',
});

// --- Storefront & Reader Associations ---
models.User.hasMany(models.CartItem, { foreignKey: 'user_id', as: 'cartItems' });
models.CartItem.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.CartItem.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.WishlistItem, { foreignKey: 'user_id', as: 'wishlistItems' });
models.WishlistItem.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.WishlistItem.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.Order, { foreignKey: 'user_id', as: 'orders' });
models.Order.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.Order.hasMany(models.OrderItem, { foreignKey: 'order_id', as: 'items' });
models.OrderItem.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
models.OrderItem.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.SubscriptionPlan.hasMany(models.Subscription, { foreignKey: 'plan_id', as: 'subscriptions' });
models.Subscription.belongsTo(models.SubscriptionPlan, { foreignKey: 'plan_id', as: 'plan' });
models.User.hasMany(models.Subscription, { foreignKey: 'user_id', as: 'subscriptions' });
models.Subscription.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.Order.hasMany(models.Payment, { foreignKey: 'order_id', as: 'payments' });
models.Payment.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
models.Subscription.hasMany(models.Payment, { foreignKey: 'subscription_id', as: 'payments' });
models.Payment.belongsTo(models.Subscription, { foreignKey: 'subscription_id', as: 'subscription' });
models.User.hasMany(models.Payment, { foreignKey: 'user_id', as: 'payments' });
models.Payment.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.User.hasMany(models.PersonalLibrary, { foreignKey: 'user_id', as: 'personalLibrary' });
models.PersonalLibrary.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.PersonalLibrary.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.ReadingProgress, { foreignKey: 'user_id', as: 'readingProgress' });
models.ReadingProgress.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.ReadingProgress.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.Bookmark, { foreignKey: 'user_id', as: 'bookmarks' });
models.Bookmark.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.Bookmark.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.Annotation, { foreignKey: 'user_id', as: 'annotations' });
models.Annotation.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.Annotation.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.User.hasMany(models.Review, { foreignKey: 'user_id', as: 'reviews' });
models.Review.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.Ebook.hasMany(models.Review, { foreignKey: 'ebook_id', as: 'reviews' });
models.Review.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });

models.Review.hasMany(models.ReviewReport, { foreignKey: 'review_id', as: 'reports' });
models.ReviewReport.belongsTo(models.Review, { foreignKey: 'review_id', as: 'review' });
models.ReviewReport.belongsTo(models.User, { foreignKey: 'reporter_user_id', as: 'reporter' });

models.User.hasMany(models.SearchHistory, { foreignKey: 'user_id', as: 'searchHistory' });
models.SearchHistory.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

// --- Institutional Library Associations (Separate Workflow) ---
models.Institution.hasMany(models.Branch, { foreignKey: 'institution_id', as: 'branches' });
models.Branch.belongsTo(models.Institution, { foreignKey: 'institution_id', as: 'institution' });

models.User.hasOne(models.Librarian, { foreignKey: 'user_id', as: 'librarianProfile' });
models.Librarian.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.Librarian.belongsTo(models.Institution, { foreignKey: 'institution_id', as: 'institution' });
models.Librarian.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });

models.User.hasMany(models.LibraryMember, { foreignKey: 'user_id', as: 'libraryMemberships' });
models.LibraryMember.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
models.LibraryMember.belongsTo(models.Institution, { foreignKey: 'institution_id', as: 'institution' });
models.LibraryMember.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });

models.LibraryMember.hasOne(models.StudentProfile, { foreignKey: 'library_member_id', as: 'studentProfile' });
models.StudentProfile.belongsTo(models.LibraryMember, { foreignKey: 'library_member_id', as: 'member' });

models.LibraryMember.hasOne(models.FacultyProfile, { foreignKey: 'library_member_id', as: 'facultyProfile' });
models.FacultyProfile.belongsTo(models.LibraryMember, { foreignKey: 'library_member_id', as: 'member' });

models.Institution.hasMany(models.PhysicalBook, { foreignKey: 'institution_id', as: 'physicalBooks' });
models.PhysicalBook.belongsTo(models.Institution, { foreignKey: 'institution_id', as: 'institution' });

models.PhysicalBook.hasMany(models.PhysicalBookCopy, { foreignKey: 'physical_book_id', as: 'copies' });
models.PhysicalBookCopy.belongsTo(models.PhysicalBook, { foreignKey: 'physical_book_id', as: 'physicalBook' });
models.Branch.hasMany(models.PhysicalBookCopy, { foreignKey: 'branch_id', as: 'bookCopies' });
models.PhysicalBookCopy.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });

models.LibraryMember.hasMany(models.LibraryTransaction, { foreignKey: 'library_member_id', as: 'transactions' });
models.LibraryTransaction.belongsTo(models.LibraryMember, { foreignKey: 'library_member_id', as: 'member' });
models.PhysicalBookCopy.hasMany(models.LibraryTransaction, { foreignKey: 'physical_book_copy_id', as: 'transactions' });
models.LibraryTransaction.belongsTo(models.PhysicalBookCopy, { foreignKey: 'physical_book_copy_id', as: 'bookCopy' });
models.LibraryTransaction.belongsTo(models.Librarian, { foreignKey: 'issued_by_librarian_id', as: 'issuedBy' });
models.LibraryTransaction.belongsTo(models.Librarian, { foreignKey: 'returned_to_librarian_id', as: 'returnedTo' });

models.LibraryTransaction.hasMany(models.LibraryRenewal, { foreignKey: 'library_transaction_id', as: 'renewals' });
models.LibraryRenewal.belongsTo(models.LibraryTransaction, { foreignKey: 'library_transaction_id', as: 'transaction' });

models.LibraryTransaction.hasMany(models.LibraryFine, { foreignKey: 'library_transaction_id', as: 'fines' });
models.LibraryFine.belongsTo(models.LibraryTransaction, { foreignKey: 'library_transaction_id', as: 'transaction' });
models.LibraryFine.belongsTo(models.LibraryMember, { foreignKey: 'library_member_id', as: 'member' });

models.LibraryMember.hasMany(models.LibraryBill, { foreignKey: 'library_member_id', as: 'bills' });
models.LibraryBill.belongsTo(models.LibraryMember, { foreignKey: 'library_member_id', as: 'member' });
models.LibraryBill.belongsTo(models.LibraryTransaction, { foreignKey: 'library_transaction_id', as: 'transaction' });
models.LibraryBill.belongsTo(models.Librarian, { foreignKey: 'created_by_librarian_id', as: 'createdBy' });

// --- Operations Associations ---
models.User.hasMany(models.Notification, { foreignKey: 'user_id', as: 'notifications' });
models.Notification.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.User.hasMany(models.AuditLog, { foreignKey: 'actor_user_id', as: 'auditLogs' });
models.AuditLog.belongsTo(models.User, { foreignKey: 'actor_user_id', as: 'actor' });

models.User.hasMany(models.SupportTicket, { foreignKey: 'user_id', as: 'supportTickets' });
models.SupportTicket.belongsTo(models.User, { foreignKey: 'user_id', as: 'requester' });
models.SupportTicket.belongsTo(models.User, { foreignKey: 'assigned_admin_id', as: 'assignedAdmin' });
models.SupportTicket.hasMany(models.SupportMessage, { foreignKey: 'ticket_id', as: 'messages' });
models.SupportMessage.belongsTo(models.SupportTicket, { foreignKey: 'ticket_id', as: 'ticket' });
models.SupportMessage.belongsTo(models.User, { foreignKey: 'sender_user_id', as: 'sender' });

models.User.hasOne(models.NotificationPreference, { foreignKey: 'user_id', as: 'notificationPreference' });
models.NotificationPreference.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });

models.Ebook.hasMany(models.BookShare, { foreignKey: 'ebook_id', as: 'shares' });
models.BookShare.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });
models.BookShare.belongsTo(models.User, { foreignKey: 'owner_user_id', as: 'owner' });
models.BookShare.belongsTo(models.User, { foreignKey: 'shared_with_user_id', as: 'recipient' });

models.Ebook.hasMany(models.SharedDiscussion, { foreignKey: 'ebook_id', as: 'discussions' });
models.SharedDiscussion.belongsTo(models.Ebook, { foreignKey: 'ebook_id', as: 'ebook' });
models.SharedDiscussion.belongsTo(models.User, { foreignKey: 'user_id', as: 'author' });
models.SharedDiscussion.belongsTo(models.BookShare, { foreignKey: 'share_id', as: 'share' });

export { sequelize };
export default models;
