# 9. Database Design — KitabGhar (Experiments 3 & 4)

- **Document ID**: `KG-ARCH-09`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Migrations**: `server/src/migrations/001_*.js` through `007_*.js`
- **Models**: `server/src/models/*.js`

---

## 1. Design Principles
- **Engine & Charset**: MySQL 8.4 InnoDB with `utf8mb4` / `utf8mb4_unicode_ci`.
- **Naming Conventions**: `snake_case` table and column names (`underscored: true`), `BIGINT UNSIGNED AUTO_INCREMENT` surrogate primary keys, explicit foreign key `ON UPDATE CASCADE` and `RESTRICT`/`CASCADE`/`SET NULL` delete policies.
- **Security**: Zero plaintext passwords; credentials isolated in `login_credentials` with default Sequelize scopes excluding secret hashes.
- **Normalization (3NF)**: Profile details, authentication secrets, catalog items, multi-format files, order line items, payments, and physical circulation copies are cleanly normalized without redundant duplication.

## 2. Schema Organization Across 7 Migrations (42 Tables)

| Migration File | Domain | Tables Created / Altered |
| :--- | :--- | :--- |
| `001_create_iam_tables.js` | Identity & Access Management | `roles`, `permissions`, `role_permissions`, `users`, `customer_profiles`, `login_credentials` |
| `002_create_catalog_tables.js` | Digital Catalog | `authors`, `publishers`, `categories`, `ebooks`, `ebook_files`, `tags`, `ebook_tags` |
| `003_create_storefront_reader_tables.js` | Storefront, Subscriptions & Reader | `cart_items`, `wishlist_items`, `orders`, `order_items`, `subscription_plans`, `subscriptions`, `payments`, `personal_libraries`, `reading_progress`, `bookmarks`, `annotations`, `reviews` |
| `004_create_institutional_library_tables.js` | Institutional Library (Exp 4) | `institutions`, `branches`, `librarians`, `library_members`, `student_profiles`, `faculty_profiles`, `physical_books`, `physical_book_copies`, `library_transactions`, `library_renewals`, `library_fines`, `library_bills` |
| `005_create_operations_tables.js` | Platform Operations | `notifications`, `audit_logs`, `support_tickets` |
| `006_phase2_enhancements.js` | Storefront & Search Expansion | `search_history`, `review_reports`, `newsletter_subscribers`, `contact_messages` + `FULLTEXT` index on `ebooks` + auth token & invoice/refund columns |
| `007_phase3_features.js` | Reader, Collaboration, Support & Settings | `book_shares`, `shared_discussions`, `notification_preferences`, `support_messages`, `system_settings` + shelf status, streak/version sync, inventory counts, fine payment columns |

## 3. Key Relationships & Referential Integrity
1. **IAM**: `Role` 1—N `User`; `Role` M—N `Permission` (`role_permissions`); `User` 1—1 `CustomerProfile`; `User` 1—1 `LoginCredential`.
2. **Digital Catalog**: `Author` 1—N `Ebook`; `Publisher` 1—N `Ebook`; `Category` 1—N `Ebook` (+ self-parent); `Ebook` 1—N `EbookFile` (unique `(ebook_id, format, is_sample)`); `Ebook` M—N `Tag`.
3. **Storefront & Reader**: `User` 1—N `Order` 1—N `OrderItem` N—1 `Ebook`; `SubscriptionPlan` 1—N `Subscription`; `Payment` links `Order` or `Subscription`; `PersonalLibrary` unique `(user_id, ebook_id)`; `ReadingProgress` unique `(user_id, ebook_id)` with `version` column; `BookShare` 1—N `SharedDiscussion`.
4. **Institutional Library**: `Institution` 1—N `Branch`; `Institution` 1—N `PhysicalBook` 1—N `PhysicalBookCopy`; `LibraryMember` 1—1 `StudentProfile`/`FacultyProfile`; `LibraryTransaction` links `LibraryMember`, `PhysicalBookCopy`, and `Librarian` (`issued_by`/`returned_to`) with child `LibraryRenewal`, `LibraryFine`, and `LibraryBill`.
