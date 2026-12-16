# 05. Database Design Proposal — KitabGhar

## 1. Normalization & Data Dictionary Preservation
The database uses **MySQL 8.4 (InnoDB, `utf8mb4_unicode_ci`)** normalized to Third Normal Form (3NF). It preserves every entity and attribute from **Experiment 3 (Data Dictionary)** and **Experiment 4 (Class Diagram)** while eliminating security flaws (such as plaintext `VARCHAR2(30)` passwords) and supporting all requirements from Experiments 1–11.

### Preservation of Experiment 3 Data Dictionary
| PDF Table (Exp 3) | PDF Columns | Normalized MySQL Table(s) | Key Improvements |
| :--- | :--- | :--- | :--- |
| `Customer` | `Customer_id` (PK), `Cust_first_name`, `Cust_last_name`, `DOB`, `Gender` | `users` + `customer_profiles` | Unified identity in `users`; typed `DATEONLY` for `dob` and `ENUM('M','F','O','N')` for `gender`. |
| `Login` | `Customer_id` (FK), `Password`, `Username` | `login_credentials` | Replaced plaintext `Password` with `password_hash` (`VARCHAR(255)` bcrypt), `password_algo`, lockout tracking, and `refresh_token_hash`. |
| `Customer Detail` | `Customer_id` (FK), `City`, `State`, `Zip`, `Phone Number`, `Email id` | `customer_profiles` + `users.email` | Consolidated contact & address attributes in `customer_profiles`; enforced unique `email` on `users`. |
| `Ebooks` | `ebook_id`, `title`, `author_id`, `category_id` | `ebooks` + `ebook_files` | Expanded with `slug`, `isbn`, `price`, `discount_price`, `status`, `drm_protected`, `publisher_id`, ratings, and multi-format `ebook_files` (`pdf`, `epub`, `mobi`). |
| `Categories` | `category_id`, `name`, `description` | `categories` | Added `slug` and self-referencing `parent_id` for hierarchical genres. |

## 2. Complete Normalized Entity Catalog (35 Tables across 5 Migrations)

### Migration 001 — Identity & Access Management (`iam`)
- `roles` (`id` PK, `name` UQ, `slug` UQ, `description`)
- `permissions` (`id` PK, `key` UQ, `module`, `description`)
- `role_permissions` (`role_id` PK/FK, `permission_id` PK/FK)
- `users` (`id` PK, `email` UQ, `role_id` FK -> `roles`, `status`, `email_verified_at`, `mfa_enabled`)
- `customer_profiles` (`id` PK, `user_id` UQ/FK -> `users`, `first_name`, `last_name`, `dob`, `gender`, `phone_number`, `address_line`, `city`, `state`, `zip_code`, `country`, `avatar_url`, `reading_preferences` JSON)
- `login_credentials` (`id` PK, `user_id` UQ/FK -> `users`, `username` UQ, `password_hash`, `password_algo`, `password_updated_at`, `failed_login_attempts`, `locked_until`, `last_login_at`, `refresh_token_hash`)

### Migration 002 — Digital eBook Catalog (`catalog`)
- `authors` (`id` PK, `user_id` UQ/FK -> `users`, `pen_name`, `biography`, `website`, `verified`)
- `publishers` (`id` PK, `user_id` UQ/FK -> `users`, `name`, `imprint`, `contact_email`, `website`, `verified`)
- `categories` (`id` PK, `parent_id` FK -> `categories`, `name` UQ, `slug` UQ, `description`)
- `ebooks` (`id` PK, `title`, `slug` UQ, `subtitle`, `isbn` UQ, `description`, `language`, `page_count`, `edition`, `price`, `discount_price`, `currency`, `status`, `drm_protected`, `cover_image_url`, `author_id` FK, `publisher_id` FK, `category_id` FK, `published_at`, `average_rating`, `review_count`)
- `ebook_files` (`id` PK, `ebook_id` FK, `format` ENUM('pdf','epub','mobi'), `storage_path`, `file_size_bytes`, `checksum_sha256`, `encryption_key_ref`, `is_sample`, `uploaded_by_user_id` FK; UQ `(ebook_id, format, is_sample)`)
- `tags` (`id` PK, `name` UQ, `slug` UQ)
- `ebook_tags` (`ebook_id` PK/FK, `tag_id` PK/FK)

### Migration 003 — Digital Storefront, Subscriptions & Reader (`storefront`, `reader`)
- `cart_items` (`id` PK, `user_id` FK, `ebook_id` FK; UQ `(user_id, ebook_id)`)
- `wishlist_items` (`id` PK, `user_id` FK, `ebook_id` FK; UQ `(user_id, ebook_id)`)
- `orders` (`id` PK, `order_number` UQ, `user_id` FK, `status`, `subtotal_amount`, `discount_amount`, `tax_amount`, `total_amount`, `currency`, `ordered_at`)
- `order_items` (`id` PK, `order_id` FK, `ebook_id` FK, `unit_price`, `quantity`, `line_total`)
- `subscription_plans` (`id` PK, `name` UQ, `slug` UQ, `description`, `price`, `currency`, `billing_cycle`, `max_devices`, `offline_download_limit`, `is_active`)
- `subscriptions` (`id` PK, `user_id` FK, `plan_id` FK, `status`, `starts_at`, `ends_at`, `auto_renew`, `cancelled_at`)
- `payments` (`id` PK, `order_id` FK, `subscription_id` FK, `user_id` FK, `payment_method` ENUM('card','easypaisa','jazzcash','upi','bank_transfer','wallet'), `provider_reference` UQ, `amount`, `currency`, `status`, `paid_at`, `metadata_json`)
- `personal_libraries` (`id` PK, `user_id` FK, `ebook_id` FK, `acquisition_type`, `order_item_id` FK, `subscription_id` FK, `acquired_at`, `is_offline_cached`; UQ `(user_id, ebook_id)`)
- `reading_progress` (`id` PK, `user_id` FK, `ebook_id` FK, `current_location`, `current_page`, `total_pages`, `progress_percent`, `last_read_at`, `synced_at`; UQ `(user_id, ebook_id)`)
- `bookmarks` (`id` PK, `user_id` FK, `ebook_id` FK, `location`, `page_number`, `label`)
- `annotations` (`id` PK, `user_id` FK, `ebook_id` FK, `location_start`, `location_end`, `highlighted_text`, `note`, `color`, `visibility`)
- `reviews` (`id` PK, `user_id` FK, `ebook_id` FK, `rating`, `title`, `comment`, `moderation_status`, `moderated_by_user_id` FK; UQ `(user_id, ebook_id)`)

### Migration 004 — Institutional Physical Library (`institutional_library`)
- `institutions` (`id` PK, `name`, `code` UQ, `type`, `address`, `city`, `state`, `contact_email`, `contact_phone`, `is_active`)
- `branches` (`id` PK, `institution_id` FK, `name`, `code`, `address`, `phone`, `is_active`; UQ `(institution_id, code)`)
- `librarians` (`id` PK, `user_id` UQ/FK, `institution_id` FK, `branch_id` FK, `employee_code` UQ, `designation`, `joined_at`)
- `library_members` (`id` PK, `user_id` FK, `institution_id` FK, `branch_id` FK, `member_code` UQ, `member_type` ENUM('student','faculty'), `date_of_membership`, `books_issued_count`, `max_book_limit`, `status`; UQ `(user_id, institution_id)`)
- `student_profiles` (`id` PK, `library_member_id` UQ/FK, `enrollment_no`, `department`, `program`, `semester`)
- `faculty_profiles` (`id` PK, `library_member_id` UQ/FK, `employee_no`, `department`, `designation`)
- `physical_books` (`id` PK, `institution_id` FK, `isbn`, `title`, `author_name`, `publisher_name`, `material_type` ENUM('study_book','journal','magazine','reference'), `edition`, `price`, `subject`, `publication_year`)
- `physical_book_copies` (`id` PK, `physical_book_id` FK, `branch_id` FK, `copy_code` UQ, `rack_no`, `status` ENUM('available','issued','reserved','damaged','lost'), `date_of_purchase`)
- `library_transactions` (`id` PK, `transaction_code` UQ, `library_member_id` FK, `physical_book_copy_id` FK, `issued_by_librarian_id` FK, `returned_to_librarian_id` FK, `date_of_issue`, `due_date`, `date_of_return`, `status`)
- `library_renewals` (`id` PK, `library_transaction_id` FK, `approved_by_librarian_id` FK, `previous_due_date`, `new_due_date`, `renewal_number`, `renewed_at`)
- `library_fines` (`id` PK, `library_transaction_id` FK, `library_member_id` FK, `assessed_by_librarian_id` FK, `fine_reason`, `days_overdue`, `amount`, `status`)
- `library_bills` (`id` PK, `bill_no` UQ, `library_member_id` FK, `library_transaction_id` FK, `created_by_librarian_id` FK, `bill_date`, `total_amount`, `paid_amount`, `status`, `paid_at`)

### Migration 005 — Platform Operations (`operations`)
- `notifications` (`id` PK, `user_id` FK, `type`, `title`, `message`, `channel`, `is_read`, `read_at`, `metadata_json`)
- `audit_logs` (`id` PK, `actor_user_id` FK, `action`, `entity_type`, `entity_id`, `ip_address`, `user_agent`, `details_json`)
- `support_tickets` (`id` PK, `ticket_number` UQ, `user_id` FK, `assigned_admin_id` FK, `subject`, `category`, `priority`, `status`, `description`, `resolution_notes`)

## 3. Migration & Seeding Strategy
- Pure ESM `.js` migrations managed via `umzug` (`SequelizeMeta` tracking table).
- Pure ESM `.js` idempotent seeders (`SequelizeData` tracking table) populating baseline roles, permissions, categories, and subscription plans without hardcoded plaintext user secrets.
