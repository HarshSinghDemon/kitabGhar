# 3. Test Scenarios — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-03`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

| Scenario ID | Scenario Description | Related Modules | Test Coverage |
| :--- | :--- | :--- | :--- |
| `SCN-01` | Validate user registration, login, password hashing, and session refresh | IAM (`authService`, `userService`) | `TC-EXP10-01`..`03` |
| `SCN-02` | Validate Role-Based Access Control across Guest, Customer, Student, Librarian, Author, Publisher, and Admin | RBAC (`authenticate`, `authorizeRoles`) | `TC-EXP10-06`, `TC-EXP10-07`, `TC-RBAC-01` |
| `SCN-03` | Validate keyword, filter, conversational NLP, and voice search discovery | Search (`bookService`, `nlpSearchParser`) | `TC-EXP10-04`, `TC-EXP10-05`, `TC-EXP10-08`, `TC-EXP10-09`, `TC-NLP-01` |
| `SCN-04` | Validate eBook metadata creation, multi-format uploads, and catalog visibility | Catalog & Uploads (`uploadService`) | `TC-EXP10-10` |
| `SCN-05` | Validate wishlist, cart subtotal/coupon discounts, checkout, and backend payment verification | Commerce (`wishlistCartService`, `commerceService`, `paymentAdapter`) | `TC-COM-01`, `TC-PAY-01` |
| `SCN-06` | Validate online reading (`PDF.js`/`EPUB.js`), progress sync concurrency, bookmarks, annotations, TTS & sharing | Reader & Collaboration (`readerService`, `sharingService`) | `TC-RBAC-01` (API guards); full DB sync **Not Run** |
| `SCN-07` | Validate institutional library inventory, issuing, returning, renewals, fine math, and institution isolation | Institutional Library (`libraryService`, `libraryRules`) | `TC-LIB-01`, `TC-RBAC-01`; DB circulation **Not Run** |
| `SCN-08` | Validate notifications, customer support tickets, admin analytics, and JS-only compliance | Operations & Governance (`supportService`, `adminService`) | `TC-GOV-01`, `TC-FE-01`, `TC-RBAC-01` |
