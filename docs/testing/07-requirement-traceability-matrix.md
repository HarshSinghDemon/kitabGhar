# 7. Requirement Traceability Matrix (RTM) — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-07`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

| Req ID | Requirement Summary | Implemented Module(s) | Test Case Ref(s) | Automated Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| `FR-01` | Registration, login, verification, password reset | `authService.js`, `authRoutes.js`, `auth/*` | `TC-EXP10-01`..`03` | `TC-EXP10-03` **Pass**; DB login `Not Run` |
| `FR-02` | RBAC across 9 DB roles + Guest | `authenticate.js`, `authorize.js`, `ProtectedRoute.jsx` | `TC-EXP10-06`, `TC-EXP10-07`, `TC-RBAC-01` | `TC-EXP10-07`, `TC-RBAC-01` **Pass**; `TC-EXP10-06` `Not Run` |
| `FR-03` | Public storefront pages | `client/src/pages/public/*` | `TC-FE-01` | Vite build **Pass**; live DB pages `Not Run` |
| `FR-04` | eBook catalog & CRUD | `bookService.js`, `BookEditorPanel.jsx` | `TC-EXP10-10` | Model/Build **Pass**; DB CRUD `Not Run` |
| `FR-05` | PDF/EPUB/MOBI uploads & CSV import | `uploadService.js`, `upload.js` | `TC-EXP10-10`, `verifyPhase2Api.js` | RBAC 403 **Pass**; DB upload `Not Run` |
| `FR-06` | Keyword, NLP & voice search | `bookService.js`, `nlpSearchParser.js`, `VoiceSearchButton.jsx` | `TC-EXP10-04`, `05`, `08`, `09`, `TC-NLP-01` | `TC-NLP-01` **Pass**; DB queries `Not Run` |
| `FR-07` | Ratings, reviews & moderation | `reviewService.js`, `BookDetailsPage.jsx` | `verifyPhase2Api.js` | Model/Build **Pass**; DB `Not Run` |
| `FR-08` | Wishlist, cart, checkout & invoices | `wishlistCartService.js`, `commerceService.js` | `TC-COM-01`, `TC-RBAC-01` | `TC-COM-01` **Pass**; DB `Not Run` |
| `FR-09` | Payment verification & subscriptions | `paymentAdapter.js`, `commerceService.js` | `TC-PAY-01` | `TC-PAY-01` **Pass**; DB `Not Run` |
| `FR-10` | PDF.js/EPUB.js reader & MOBI adapter | `readerService.js`, `mobiAdapter.js`, `BookReaderPage.jsx` | `TC-RBAC-01`, `TC-FE-01` | API guards & build **Pass**; DB stream `Not Run` |
| `FR-11` | Progress sync, shelves & streaks | `readerService.js`, `LibraryCollectionPage.jsx` | `TC-RBAC-01` | Joi `400` & `401` **Pass**; DB sync `Not Run` |
| `FR-12` | Accessibility (TTS, themes, dyslexia font) | `ThemeContext.jsx`, `BookReaderPage.jsx` | `TC-FE-01` | Build **Pass**; browser UAT `Not Run` |
| `FR-13` | Collaboration & expiring shares | `sharingService.js`, `SharedBookPage.jsx` | `TC-RBAC-01` | Auth/Joi guards **Pass**; DB `Not Run` |
| `FR-14` | Author & Publisher dashboards | `AuthorDashboardPage.jsx`, `PublisherDashboardPage.jsx` | `TC-FE-01` | Build **Pass**; DB `Not Run` |
| `FR-15` | Institutional setup & inventory | `libraryService.js`, `LibraryDashboardPage.jsx` | `TC-RBAC-01` | RBAC guards **Pass**; DB `Not Run` |
| `FR-16` | Physical issue, return, renew, fines, bills | `libraryService.js`, `libraryRules.js` | `TC-LIB-01`, `TC-RBAC-01` | `TC-LIB-01` **Pass**; DB txns `Not Run` |
| `FR-17` | Hybrid recommendation engine | `recommendationService.js` | `verifyPhase2Api.js`, `phase3.test.js` | Adapter status **Pass**; DB `Not Run` |
| `FR-18` | Notifications & support tickets | `supportService.js`, `emailAdapter.js` | `TC-RBAC-01` | Guards & adapter **Pass**; DB `Not Run` |
| `FR-19` | Admin analytics, audit logs & docs center | `adminService.js`, `docsService.js`, `AdminDashboardPage.jsx` | `TC-RBAC-01`, `TC-FE-01` | Guards & build **Pass**; DB `Not Run` |
| `NFR-01` | Performance (< 3s target) | Indexes, pool, gzip | `08-performance-test-report.md` | **Not Run** (load bench pending DB) |
| `NFR-02`..`08` | Security, reliability, JS-only, auditability | `verify-no-ts.js`, `security.js`, `audit.js` | `TC-GOV-01`, `TC-RBAC-01` | **Pass** |
