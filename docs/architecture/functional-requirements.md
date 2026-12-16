# 11. Functional Requirements — KitabGhar (Experiments 2, 4, 6 & 11)

- **Document ID**: `KG-ARCH-11`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

| Req ID | Requirement Title | Description | Implemented Module(s) |
| :--- | :--- | :--- | :--- |
| **FR-01** | User Registration & Authentication | Register users (`customer`, `author`, `publisher`, `educator`), login with HTTP-only refresh cookie + JWT, logout, verify email, forgot/reset password, change password. | `authRoutes.js`, `authService.js`, `LoginPage.jsx`, `RegisterPage.jsx` |
| **FR-02** | Role-Based Access Control | Enforce 9 database roles + guest across backend middleware (`authenticate`, `authorizeRoles`) and frontend `ProtectedRoute`. | `authorize.js`, `ProtectedRoute.jsx` |
| **FR-03** | Public Storefront & Pages | Provide Home, Explore, Categories, Book Details, Author/Publisher Profiles, About, Contact, and FAQ pages. | `client/src/pages/public/*` |
| **FR-04** | eBook Catalog & CRUD | Manage eBooks with title, subtitle, ISBN, genre, summary, description, language, edition, price/discount, `draft`/`published`/`archived` statuses. | `bookService.js`, `BookEditorPanel.jsx` |
| **FR-05** | Multi-Format Upload & Bulk CSV | Upload `PDF`, `EPUB`, `MOBI` files, cover images, SHA-256 verification, and bulk CSV metadata import into non-public storage. | `uploadService.js`, `upload.js` |
| **FR-06** | Search, NLP & Voice Discovery | Search across title, author, publisher, genre, category, description, ISBN with autocomplete, filters, sorting, pagination, history, NLP intent parser, and Web Speech voice search. | `bookService.js`, `nlpSearchParser.js`, `ExploreBooksPage.jsx`, `VoiceSearchButton.jsx` |
| **FR-07** | Ratings, Reviews & Moderation | Entitlement-gated reviews, duplicate prevention, average rating recalculation, review reporting, and admin moderation. | `reviewService.js`, `BookDetailsPage.jsx`, `AdminDashboardPage.jsx` |
| **FR-08** | Wishlist, Cart & Checkout | Wishlist toggle, cart quantity/coupon calculations (`KITAB10`, `READER20`), free & paid checkout, order details, and printable invoices. | `wishlistCartService.js`, `commerceService.js`, `CartPage.jsx`, `CheckoutPage.jsx` |
| **FR-09** | Payment Verification & Subscriptions | Server-side verification via `MockDevPaymentAdapter` + `RazorpayPaymentAdapter` skeleton; never store card numbers; tiered plans (`Free`, `Monthly`, `Annual`) with renew/cancel/refunds. | `paymentAdapter.js`, `commerceService.js`, `SubscriptionsPage.jsx` |
| **FR-10** | Online Reader (`PDF.js` & `EPUB.js`) | Distraction-free reading with page/chapter nav, TOC, in-book search, fullscreen, bookmarks, highlights, notes, and MOBI conversion adapter. | `readerService.js`, `mobiAdapter.js`, `BookReaderPage.jsx` |
| **FR-11** | Reading Sync & Personal Shelves | Sync progress (`version` & `clientTimestamp` conflict guard), reading time, streaks, and shelves (`want_to_read`, `currently_reading`, `completed`, `purchased`, `free`). | `readerService.js`, `LibraryCollectionPage.jsx` |
| **FR-12** | Accessibility & Themes | Web Speech TTS with play/pause/stop/speed, Light/Dark/Sepia/High-Contrast themes, dyslexia-friendly typography, large text scale, keyboard navigation. | `ThemeContext.jsx`, `BookReaderPage.jsx`, `AccountSettingsPage.jsx` |
| **FR-13** | Collaboration & Secure Sharing | Expiring share links (`read_only`, `read_notes`, `collaborate`), revocation, shared annotations, and discussions. | `sharingService.js`, `SharedBookPage.jsx` |
| **FR-14** | Author & Publisher Studios | Role-scoped dashboards for book management, sales, royalty calculations, reviews, and profiles. | `taxonomyService.js`, `AuthorDashboardPage.jsx`, `PublisherDashboardPage.jsx` |
| **FR-15** | Institutional Library Setup | Manage institutions, branches, librarians, student/faculty members, borrowing limits, and physical inventory (`study_book`, `journal`, `magazine`, `reference`). | `libraryService.js`, `LibraryDashboardPage.jsx` |
| **FR-16** | Physical Circulation & Billing | Transactional issue, return, renewal checks, overdue fine calculation, fine payment, bill generation/settlement, printable receipts, and CSV exports. | `libraryService.js`, `libraryRules.js`, `LibraryDashboardPage.jsx` |
| **FR-17** | Recommendation Engine | Hybrid rules-based + collaborative filtering recommendations with external AI adapter interface. | `recommendationService.js`, `HomePage.jsx` |
| **FR-18** | Notifications & Support | In-app notifications, preferences, admin broadcasts, Nodemailer/dev-outbox email adapter, and support tickets with attachments & replies. | `supportService.js`, `emailAdapter.js`, `NotificationsPage.jsx`, `SupportTicketsPage.jsx` |
| **FR-19** | Admin Analytics & Governance | Real-DB analytics charts, user/role/permission CRUD, audit logs, system settings, integrations registry, and Admin Documentation Center. | `adminService.js`, `docsService.js`, `AdminDashboardPage.jsx` |
