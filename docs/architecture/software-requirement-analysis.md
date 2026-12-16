# 6. Software Requirement Analysis — KitabGhar (Experiment 6)

- **Document ID**: `KG-ARCH-06`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 6 (Pages 12–13), Experiment 4 (Pages 7–10)

---

## 1. Module-by-Module Analysis & Implemented Deliverables

| # | Manual Module (Exp 6) | Key Features & Requirements | Actual KitabGhar Implementation |
| :---: | :--- | :--- | :--- |
| **1** | **User Management** | Registration, login, role management, profile updates, password reset, email verification | `authService.js`, `userService.js`, `authRoutes.js`, `userRoutes.js`, `LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `AccountSettingsPage.jsx` |
| **2** | **E-Book Catalog** | Browse/search with filters, metadata, categories, tags | `bookService.js`, `taxonomyService.js`, `ExploreBooksPage.jsx`, `CategoriesPage.jsx`, `BookDetailsPage.jsx` |
| **3** | **E-Book Upload & Management** | Upload PDF/EPUB/MOBI, cover images, bulk CSV import, `draft`/`published`/`archived` status control | `uploadService.js`, `upload.js` (Multer), `BookEditorPanel.jsx`, `AuthorDashboardPage.jsx`, `PublisherDashboardPage.jsx` |
| **4** | **Reading Module** | Online viewer (`PDF.js`/`EPUB.js`), bookmarks, highlights/annotations, themes, font/line spacing, TTS | `readerService.js`, `mobiAdapter.js`, `BookReaderPage.jsx` |
| **5** | **Recommendation & Personalization** | Personalized recommendations (history, genres, ratings, collaborative filtering), similar books | `recommendationService.js`, `recommendationRoutes.js`, `HomePage.jsx` |
| **6** | **Ratings & Reviews** | Star ratings, written reviews, aggregated scores, duplicate prevention, reporting & moderation | `reviewService.js`, `reviewRoutes.js`, `BookDetailsPage.jsx`, `AdminDashboardPage.jsx` |
| **7** | **Payment & Subscription Management** | Subscription tiers, secure payment verification, billing history & invoices | `commerceService.js`, `paymentAdapter.js`, `CheckoutPage.jsx`, `OrderDetailInvoicePage.jsx`, `SubscriptionsPage.jsx` |
| **8** | **Admin Dashboard** | Manage users/roles/books/categories/orders, analytics charts, moderation, support, audit logs | `adminService.js`, `adminRoutes.js`, `AdminDashboardPage.jsx`, `AnalyticsBarChart.jsx` |
| **9** | **Notifications & Messaging** | In-app & email alerts, read/unread/delete, preferences, announcements, support tickets | `userService.js`, `emailAdapter.js`, `supportService.js`, `NotificationsPage.jsx`, `SupportTicketsPage.jsx` |
| **10** | **Search & Advanced Query** | Full-text & multi-field search, autocomplete, filters, search history, NLP & voice search | `bookService.js`, `nlpSearchParser.js`, `VoiceSearchButton.jsx`, `ExploreBooksPage.jsx` |

## 2. Preserved Experiment 4 Institutional Library Module
In addition to the 10 storefront modules in Experiment 6, KitabGhar preserves and implements the full Experiment 4 physical circulation system inside `server/src/services/libraryService.js`, `server/src/utils/libraryRules.js`, `server/src/routes/libraryRoutes.js`, and `client/src/pages/library/LibraryDashboardPage.jsx` (Institutions, Branches, Librarians, Students, Faculty, Physical Inventory, Issue, Return, Renewals, Fines, Bills, and Reports).
