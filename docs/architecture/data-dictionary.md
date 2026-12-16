# 10. Complete Data Dictionary — KitabGhar (Experiment 3 Preserved & Expanded)

- **Document ID**: `KG-ARCH-10`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Source of Truth**: `server/src/migrations/001_*.js` – `007_*.js` & `server/src/models/*.js`

---

## 1. Preservation of Experiment 3 Original Data Dictionary
The original 5 tables on Pages 5–6 of `docs/reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf` are preserved and normalized into production MySQL tables:

| Original PDF Entity | Original PDF Attributes | Implemented MySQL Table(s) | Modernization & Security Notes |
| :--- | :--- | :--- | :--- |
| **CUSTOMER** | `Customer_id` (PK), `Cust_first_name`, `Cust_last_name`, `DOB`, `Gender` | `users` + `customer_profiles` | `users.id` serves as unified user PK; `customer_profiles.first_name`, `last_name`, `dob` (`DATEONLY`), `gender` (`ENUM('M','F','O','N')`). |
| **LOGIN** | `Customer_id` (FK), `Password`, `Username` | `login_credentials` | Plaintext `VARCHAR2(30)` replaced by `password_hash` (`VARCHAR(255)` bcrypt), `password_algo`, lockout tracking, and SHA-256 token hashes. |
| **CUSTOMER DETAILS** | `Customer_id` (FK), `City`, `State`, `Zip`, `Phone Number`, `Email id` | `customer_profiles` + `users.email` | `email` (`VARCHAR(120)` UNIQUE) placed on `users`; `city`, `state`, `zip_code`, `phone_number`, `address_line`, `country` on `customer_profiles`. |
| **EBOOK** | `ebook_id`, `title`, `author_id`, `category_id` | `ebooks` + `ebook_files` | Expanded with `slug`, `isbn`, `genre`, `summary`, `description`, `price`, `discount_price`, `status`, `drm_protected`, `downloads_count`, `FULLTEXT` search index, and `ebook_files` (`pdf`, `epub`, `mobi`). |
| **CATEGORY** | `category_id`, `name`, `description` | `categories` | Expanded with `slug` (UNIQUE) and `parent_id` (self-FK). |

---

## 2. Full Implemented MySQL Data Dictionary (42 Tables)

### 2.1 Identity & Access Management (`001_create_iam_tables.js`, `006`)
#### Table: `roles`
| Column | MySQL Type | Key | Null | Unique | Notes / Index |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | PK | NO | YES | Auto-increment |
| `name` | `VARCHAR(60)` | — | NO | YES | e.g., `Customer`, `Administrator` |
| `slug` | `VARCHAR(60)` | — | NO | YES | `customer`, `author`, `publisher`, `student`, `faculty`, `educator`, `librarian`, `institutional_admin`, `admin` |
| `description` | `VARCHAR(255)` | — | YES | NO | Role summary |
| `created_at`, `updated_at` | `DATETIME` | — | NO | NO | Managed timestamps |

#### Table: `permissions`
| Column | MySQL Type | Key | Null | Unique | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | PK | NO | YES | Auto-increment |
| `key` | `VARCHAR(100)` | — | NO | YES | Permission identifier (e.g., `ebook.upload`) |
| `module` | `VARCHAR(60)` | — | NO | NO | Domain group |
| `description` | `VARCHAR(255)` | — | YES | NO | Description |

#### Table: `role_permissions`
| Column | MySQL Type | Key | Null | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `role_id` | `BIGINT UNSIGNED` | PK, FK -> `roles.id` | NO | `ON DELETE CASCADE` |
| `permission_id` | `BIGINT UNSIGNED` | PK, FK -> `permissions.id` | NO | `ON DELETE CASCADE` |

#### Table: `users`
| Column | MySQL Type | Key | Null | Unique | Notes / Indexes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | PK | NO | YES | Auto-increment |
| `email` | `VARCHAR(120)` | — | NO | YES | Account email |
| `role_id` | `BIGINT UNSIGNED` | FK -> `roles.id` | NO | NO | Index `idx_users_role_id`, `ON DELETE RESTRICT` |
| `status` | `ENUM('active','inactive','suspended','pending_verification')` | — | NO | NO | Default `'active'`; Index `idx_users_status` |
| `email_verified_at` | `DATETIME` | — | YES | NO | Verification timestamp |
| `mfa_enabled` | `TINYINT(1)` | — | NO | NO | Default `0` |

#### Table: `customer_profiles`
| Column | MySQL Type | Key | Null | Unique | Notes / Indexes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | PK | NO | YES | Auto-increment |
| `user_id` | `BIGINT UNSIGNED` | FK -> `users.id` | NO | YES | `ON DELETE CASCADE` |
| `first_name` | `VARCHAR(60)` | — | NO | NO | Preserves `Cust_first_name` |
| `last_name` | `VARCHAR(60)` | — | NO | NO | Preserves `Cust_last_name` |
| `dob` | `DATE` | — | YES | NO | Preserves `DOB` |
| `gender` | `ENUM('M','F','O','N')` | — | YES | NO | Preserves `Gender` |
| `phone_number` | `VARCHAR(20)` | — | YES | NO | Index `idx_customer_profiles_phone` |
| `address_line`, `city`, `state`, `zip_code`, `country` | `VARCHAR(255/80/20)` | — | YES | NO | Preserves Customer Details |
| `avatar_url` | `VARCHAR(500)` | — | YES | NO | Optional profile image |
| `reading_preferences` | `JSON` | — | YES | NO | Reader theme, font, spacing, TTS rate |

#### Table: `login_credentials`
| Column | MySQL Type | Key | Null | Unique | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | PK | NO | YES | Auto-increment |
| `user_id` | `BIGINT UNSIGNED` | FK -> `users.id` | NO | YES | `ON DELETE CASCADE` |
| `username` | `VARCHAR(60)` | — | NO | YES | Preserves `Username` |
| `password_hash` | `VARCHAR(255)` | — | NO | NO | **Hashed via bcrypt (never plaintext)** |
| `password_algo` | `VARCHAR(30)` | — | NO | NO | Default `'bcrypt'` |
| `password_updated_at`, `locked_until`, `last_login_at` | `DATETIME` | — | YES | NO | Security & lockout tracking |
| `failed_login_attempts` | `INT UNSIGNED` | — | NO | NO | Default `0` |
| `refresh_token_hash`, `email_verification_token_hash`, `password_reset_token_hash` | `VARCHAR(255)` | — | YES | NO | SHA-256 hashes only |
| `email_verification_expires_at`, `password_reset_expires_at` | `DATETIME` | — | YES | NO | Token expiry |

---

### 2.2 Digital Catalog (`002_create_catalog_tables.js`, `006`)
- **`authors`**: `id` (PK), `user_id` (UQ, FK -> `users.id`), `pen_name` (`VARCHAR(120)`, `idx_authors_pen_name`), `biography` (`TEXT`), `website` (`VARCHAR(255)`), `verified` (`BOOLEAN`).
- **`publishers`**: `id` (PK), `user_id` (UQ, FK -> `users.id`), `name` (`VARCHAR(150)`, `idx_publishers_name`), `imprint` (`VARCHAR(150)`), `contact_email` (`VARCHAR(120)`), `website` (`VARCHAR(255)`), `verified` (`BOOLEAN`).
- **`categories`**: `id` (PK), `parent_id` (FK -> `categories.id`), `name` (`VARCHAR(100)` UQ), `slug` (`VARCHAR(120)` UQ), `description` (`VARCHAR(500)`).
- **`ebooks`**: `id` (PK), `title` (`VARCHAR(255)`, `idx_ebooks_title`), `slug` (`VARCHAR(280)` UQ), `subtitle` (`VARCHAR(255)`), `isbn` (`VARCHAR(20)` UQ), `genre` (`VARCHAR(100)`), `summary` (`TEXT`), `description` (`TEXT`), `language` (`VARCHAR(40)`), `page_count` (`INT UNSIGNED`), `edition` (`VARCHAR(40)`), `price` (`DECIMAL(10,2)`), `discount_price` (`DECIMAL(10,2)`), `currency` (`VARCHAR(10)`), `status` (`ENUM('draft','published','archived')`, `idx_ebooks_status`), `drm_protected` (`BOOLEAN`), `cover_image_url` (`VARCHAR(500)`), `author_id` (FK -> `authors.id`, `idx_ebooks_author_id`), `publisher_id` (FK -> `publishers.id`), `category_id` (FK -> `categories.id`, `idx_ebooks_category_id`), `published_at` (`DATETIME`), `average_rating` (`DECIMAL(3,2)`), `review_count` (`INT UNSIGNED`), `downloads_count` (`INT UNSIGNED`), `is_featured`, `is_trending`, `is_special_offer` (`BOOLEAN`), plus `FULLTEXT INDEX ft_ebooks_search (title, subtitle, genre, summary, description)`.
- **`ebook_files`**: `id` (PK), `ebook_id` (FK -> `ebooks.id`), `format` (`ENUM('pdf','epub','mobi')`), `storage_path` (`VARCHAR(500)`), `file_size_bytes` (`BIGINT UNSIGNED`), `checksum_sha256` (`VARCHAR(64)`), `encryption_key_ref` (`VARCHAR(120)`), `is_sample` (`BOOLEAN`), `uploaded_by_user_id` (FK -> `users.id`); UQ `uq_ebook_files_ebook_format_sample` (`ebook_id`, `format`, `is_sample`).
- **`tags`** & **`ebook_tags`**: `tags(id PK, name UQ, slug UQ)`; `ebook_tags(ebook_id PK/FK, tag_id PK/FK)`.

---

### 2.3 Storefront, Reader & Collaboration (`003`, `006`, `007`)
- **`cart_items`**: `id` (PK), `user_id` (FK), `ebook_id` (FK), `quantity` (`INT UNSIGNED`); UQ `uq_cart_items_user_ebook`.
- **`wishlist_items`**: `id` (PK), `user_id` (FK), `ebook_id` (FK); UQ `uq_wishlist_items_user_ebook`.
- **`orders`**: `id` (PK), `order_number` (UQ), `invoice_number` (UQ), `user_id` (FK), `status` (`ENUM('pending','paid','cancelled','refunded')`), `subtotal_amount`, `discount_amount`, `tax_amount`, `total_amount` (`DECIMAL(10,2)`), `currency`, `coupon_code`, `billing_name`, `billing_email`, `ordered_at`; Index `idx_orders_user_status`.
- **`order_items`**: `id` (PK), `order_id` (FK), `ebook_id` (FK), `unit_price`, `quantity`, `line_total`; Index `idx_order_items_order_id`.
- **`subscription_plans`**: `id` (PK), `name` (UQ), `slug` (UQ), `description`, `price`, `currency`, `billing_cycle` (`ENUM('monthly','quarterly','annual')`), `max_devices`, `offline_download_limit`, `is_active`.
- **`subscriptions`**: `id` (PK), `user_id` (FK), `plan_id` (FK), `status` (`ENUM('active','past_due','cancelled','expired')`), `starts_at`, `ends_at`, `auto_renew`, `cancelled_at`; Index `idx_subscriptions_user_status`.
- **`payments`**: `id` (PK), `order_id` (FK), `subscription_id` (FK), `user_id` (FK), `payment_method` (`ENUM('card','easypaisa','jazzcash','upi','bank_transfer','wallet')`), `provider_reference` (UQ), `amount`, `currency`, `status` (`ENUM('pending','completed','failed','refunded')`), `paid_at`, `metadata_json`, `refund_reason`, `refunded_at`, `failure_reason`; Index `idx_payments_user_status`.
- **`personal_libraries`**: `id` (PK), `user_id` (FK), `ebook_id` (FK), `acquisition_type` (`ENUM('purchase','subscription','free','institutional_license')`), `order_item_id` (FK), `subscription_id` (FK), `acquired_at`, `is_offline_cached`, `reading_status` (`ENUM('want_to_read','currently_reading','completed')`); UQ `uq_personal_libraries_user_ebook`.
- **`reading_progress`**: `id` (PK), `user_id` (FK), `ebook_id` (FK), `current_location`, `current_page`, `total_pages`, `progress_percent` (`DECIMAL(5,2)`), `last_read_at`, `synced_at`, `total_reading_seconds`, `last_session_date`, `streak_days`, `version`; UQ `uq_reading_progress_user_ebook`.
- **`bookmarks`**: `id` (PK), `user_id` (FK), `ebook_id` (FK), `location`, `page_number`, `label`; Index `idx_bookmarks_user_ebook`.
- **`annotations`**: `id` (PK), `user_id` (FK), `ebook_id` (FK), `location_start`, `location_end`, `highlighted_text`, `note`, `color`, `visibility` (`ENUM('private','shared_link','public')`); Index `idx_annotations_user_ebook`.
- **`reviews`** & **`review_reports`**: `reviews(id PK, user_id FK, ebook_id FK, rating TINYINT, title, comment, moderation_status, moderated_by_user_id FK; UQ uq_reviews_user_ebook)`; `review_reports(id PK, review_id FK, reporter_user_id FK, reason, status, reviewed_by_user_id FK; UQ uq_review_reports_review_reporter)`.
- **`search_history`**: `id` (PK), `user_id` (FK), `query`, `filters_json`, `results_count`; Index `idx_search_history_user_created`.
- **`book_shares`** & **`shared_discussions`**: `book_shares(id PK, ebook_id FK, owner_user_id FK, shared_with_user_id FK, share_token_hash UQ, permission ENUM('read_only','read_notes','collaborate'), title, expires_at, revoked_at)`; `shared_discussions(id PK, ebook_id FK, share_id FK, user_id FK, parent_id FK, location_ref, message)`.

---

### 2.4 Institutional Physical Library (`004`, `007`)
- **`institutions`**: `id` (PK), `name`, `code` (UQ), `type` (`ENUM('university','college','school','public_library','organization')`), `address`, `city`, `state`, `contact_email`, `contact_phone`, `is_active`, `settings_json`.
- **`branches`**: `id` (PK), `institution_id` (FK), `name`, `code`, `address`, `phone`, `is_active`; UQ `uq_branches_institution_code`.
- **`librarians`**: `id` (PK), `user_id` (UQ, FK), `institution_id` (FK), `branch_id` (FK), `employee_code` (UQ), `designation`, `joined_at`.
- **`library_members`**: `id` (PK), `user_id` (FK), `institution_id` (FK), `branch_id` (FK), `member_code` (UQ), `member_type` (`ENUM('student','faculty')`), `date_of_membership`, `books_issued_count`, `max_book_limit`, `status` (`ENUM('active','suspended','expired')`); UQ `uq_library_members_user_institution`.
- **`student_profiles`** & **`faculty_profiles`**: Subtype tables linked 1—1 via `library_member_id` (UQ, FK).
- **`physical_books`**: `id` (PK), `institution_id` (FK), `isbn`, `title`, `author_name`, `publisher_name`, `material_type` (`ENUM('study_book','journal','magazine','reference')`), `edition`, `price`, `subject`, `publication_year`, `total_quantity`, `available_quantity`; Indexes `idx_physical_books_inst_type`, `idx_physical_books_title`.
- **`physical_book_copies`**: `id` (PK), `physical_book_id` (FK), `branch_id` (FK), `copy_code` (UQ), `rack_no`, `status` (`ENUM('available','issued','reserved','damaged','lost')`), `date_of_purchase`; Index `idx_physical_book_copies_branch_status`.
- **`library_transactions`**: `id` (PK), `transaction_code` (UQ), `library_member_id` (FK), `physical_book_copy_id` (FK), `issued_by_librarian_id` (FK), `returned_to_librarian_id` (FK), `date_of_issue`, `due_date`, `date_of_return`, `status` (`ENUM('issued','renewed','returned','overdue','lost')`), `notes`; Indexes `idx_library_transactions_member_status`, `idx_library_transactions_due_status`.
- **`library_renewals`**: `id` (PK), `library_transaction_id` (FK), `approved_by_librarian_id` (FK), `previous_due_date`, `new_due_date`, `renewal_number`, `renewed_at`.
- **`library_fines`**: `id` (PK), `library_transaction_id` (FK), `library_member_id` (FK), `assessed_by_librarian_id` (FK), `fine_reason` (`ENUM('overdue','damage','lost')`), `days_overdue`, `amount`, `status` (`ENUM('unpaid','billed','paid','waived')`), `paid_amount`, `paid_at`, `payment_method`, `notes`.
- **`library_bills`**: `id` (PK), `bill_no` (UQ), `library_member_id` (FK), `library_transaction_id` (FK), `created_by_librarian_id` (FK), `bill_date`, `total_amount`, `paid_amount`, `status` (`ENUM('unpaid','partial','paid','void')`), `paid_at`; Index `idx_library_bills_member_status`.

---

### 2.5 Platform Operations & Public (`005`, `006`, `007`)
- **`notifications`** & **`notification_preferences`**: In-app/email alerts (`user_id` FK, `is_read`, `idx_notifications_user_read`) and per-user channel/topic toggles.
- **`audit_logs`**: `id` (PK), `actor_user_id` (FK), `action`, `entity_type`, `entity_id`, `ip_address`, `user_agent`, `details_json`; Indexes `idx_audit_logs_entity`, `idx_audit_logs_actor`.
- **`support_tickets`** & **`support_messages`**: Ticketing workflow (`ticket_number` UQ, `category`, `priority`, `status`, `attachment_path`) and threaded replies.
- **`system_settings`**, **`newsletter_subscribers`**, **`contact_messages`**: Platform settings JSON, newsletter subscriptions (`email` UQ), and contact inquiries.
