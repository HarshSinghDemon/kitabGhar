# 02. Project Scope — KitabGhar

## 1. In-Scope Capabilities

### A. Digital eBook Management Platform
- **Identity & Account Management**: Secure registration, login, password hashing (`bcrypt`), JWT access/refresh sessions, role-based access control (RBAC), profile and reading preference management.
- **Catalog & Publishing**: Categories, tags, author/publisher profiles, single eBook upload (`PDF`, `EPUB`, `MOBI`), bulk import pipeline, draft/published/archived lifecycle, sample previews.
- **Discovery & Search**: Keyword search, multi-facet filtering (category, author, price, language, rating), autocomplete, search history, and future NLP/voice search readiness.
- **Commerce & Monetization**: Shopping cart, wishlist, digital orders, payment tracking (`card`, `easypaisa`, `jazzcash`, `upi`, `bank_transfer`, `wallet`), subscription tiers, billing history, and personal digital library entitlements.
- **Online Reader & Accessibility**: Interactive reader for `PDF`/`EPUB`/`MOBI`, reading progress syncing, bookmarks, highlights & annotations (private or shared), dark mode, dyslexia-friendly font options, and Web Speech API Text-to-Speech (TTS).
- **Engagement & Community**: Star ratings, written reviews with admin moderation, personalized recommendations architecture, social sharing hooks, and in-app/email notifications.

### B. Institutional Library Management (Separated Workflow)
- **Institution & Branch Hierarchy**: Multi-institution and multi-branch management.
- **Member Records**: Student and Faculty member records with enrollment/employee codes, membership dates, active issued count, and configurable `max_book_limit`.
- **Physical Inventory**: Study books, journals, magazines, and reference books with copy-level tracking (`copy_code`, `rack_no`, `status`, `date_of_purchase`).
- **Circulation Lifecycle**: Physical issue, return, renewal history, due-date tracking, automated overdue fine calculation, and formal librarian-issued bills.
- **Reporting**: Branch circulation summaries, overdue reports, and fine/bill collection logs.

### C. Platform Operations & Quality
- **Administrator Dashboard**: System analytics, user engagement, revenue tracking, content performance, review moderation, and audit logging.
- **Customer Support**: Ticketing system for account, payment, reader, and institutional library issues.
- **Security & Privacy**: TLS/SSL transport readiness, Helmet security headers, CORS allowlisting, rate limiting, Joi request validation, encrypted/DRM-aware file storage paths, and zero plaintext password storage.

## 2. Out-of-Scope (Phase 1 vs. Later Phases)
- **Phase 1 (Current Phase)**: Architecture definition, project scaffolding, strict JavaScript-only enforcement, Docker/MySQL configuration, normalized Sequelize models and migrations, health-check API, validation/error middleware foundation, frontend shell, and complete academic/technical documentation.
- **Phase 2 & Beyond**: Full domain CRUD APIs, interactive UI screens, payment gateway adapters, file upload/reader engines, bulk import processors, AI recommendation engine, and automated test suites.
