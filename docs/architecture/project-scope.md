# 3. Project Scope — KitabGhar (Experiments 1 & 2)

- **Document ID**: `KG-ARCH-03`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 1 (Page 1), Experiment 2 (Pages 1–4), Experiment 6 (Pages 12–13)

---

## 1. Scope Summary
The scope of **KitabGhar** encompasses the design, implementation, and verification of a dual-domain web platform catering to individual readers, authors, publishers, educators, librarians, and platform administrators.

## 2. In-Scope Implemented Modules

### 2.1 Digital eBook Storefront & Publishing
- **Public Storefront**: Home showcase, Explore catalog, Categories, Author/Publisher profiles, Book Details, About, Contact, FAQ.
- **Identity & RBAC**: Registration, login, HTTP-only cookie + JWT refresh rotation, email verification, password reset, profile management, and role/permission enforcement across 9 database-backed roles (`customer`, `author`, `publisher`, `student`, `faculty`, `educator`, `librarian`, `institutional_admin`, `admin`) plus unauthenticated `guest`.
- **Publishing & Uploads**: Book CRUD (`draft`, `published`, `archived`), multi-format upload (`PDF`, `EPUB`, `MOBI`) stored outside public static directories in `server/uploads/`, cover upload, SHA-256 checksums, and CSV bulk metadata import.
- **Search & Discovery**: Full-text & multi-facet search (title, author, publisher, genre, category, description, ISBN), autocomplete, search history, natural-language conversational intent parser, and browser Web Speech voice search.
- **Commerce & Subscriptions**: Wishlist, shopping cart with coupon calculation (`KITAB10`, `READER20`), checkout, server-verified `MockDevPaymentAdapter` + `RazorpayPaymentAdapter` skeleton, invoice generation, refunds, and tiered subscriptions (`Free Reader`, `Standard Monthly`, `Scholar Annual`).
- **Online Reader, Sync & Collaboration**: `PDF.js` + `EPUB.js` rendering, optional MOBI server conversion adapter (`ebook-convert`), progress synchronization with optimistic version/timestamp protection, reading streaks, bookmarks, highlights/annotations, Light/Dark/Sepia/High-Contrast themes, dyslexia typography, Web Speech TTS, expiring share links, and shared discussions.
- **Recommendations**: Hybrid rules-based + collaborative filtering engine with optional external AI adapter.

### 2.2 Institutional Library Management (Separated Workflow)
- Institution and multi-branch management with configurable circulation rules (`settings_json`).
- Student and faculty member records (`library_members`, `student_profiles`, `faculty_profiles`) with borrowing limits.
- Physical catalog & copy inventory (`study_book`, `journal`, `magazine`, `reference`, `rack_no`, `copy_code`).
- Transactional issue, return, renewal history, overdue fine calculation, formal bill creation/payment, printable receipts, and CSV reports.

### 2.3 Platform Governance & Operations
- Customer support ticketing with permitted file attachments and message threads.
- In-app notifications, preference controls, admin announcements, and Nodemailer/dev-outbox email adapter.
- Admin dashboard with real-DB analytics charts, user/role/permission management, review moderation, audit logs, system settings, and an admin-only Project Documentation Center.

## 3. Out-of-Scope / External Dependencies
- Live payment processing, live SMTP delivery, Calibre MOBI-to-EPUB conversion, external AI recommendation endpoints, translation APIs, partner physical e-commerce, OPDS federation, and cloud CDN delivery require external credentials/binaries (documented in `.env.example` and Section 10 of Phase 4).
