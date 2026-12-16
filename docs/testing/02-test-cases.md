# 2. Test Cases — KitabGhar (Experiments 7 & 10)

- **Document ID**: `KG-TST-02`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Automated Suites**: `server/tests/experiment10.test.js`, `server/tests/phase3.test.js`, `server/src/scripts/verifyPhase2Api.js`

---

| Test Case ID | Objective | Description | Prerequisites | Test Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-EXP10-01` | Validate Correct Login Credentials | Verify valid login returns JWT & user context | Seeded MySQL `users` / `login_credentials` | `POST /api/v1/auth/login` with valid `usernameOrEmail` & `password` | HTTP `200`, `accessToken` returned | Skipped (`MySQL server unavailable on 127.0.0.1:3306`) | **Not Run** |
| `TC-EXP10-02` | Handle Invalid Password | Reject wrong password for valid user | Seeded MySQL user | `POST /api/v1/auth/login` with `wrongpass` | HTTP `401`, `"Invalid credentials"` | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-03` | Required Field Validation | Reject empty login fields | Express API running | `POST /api/v1/auth/login` with `{ usernameOrEmail: '', password: '' }` | HTTP `400`, `"Validation failed"` | HTTP `400`, `"Validation failed"` | **Pass** |
| `TC-EXP10-04` | Search Existing Book (`Harry Potter`) | Return matching books from catalog | Seeded MySQL `ebooks` | `GET /api/v1/books/search?q=Harry%20Potter` | HTTP `200`, matching books returned | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-05` | Handle No Results (`RandomBook`) | Return empty list & friendly message | Seeded MySQL `ebooks` | `GET /api/v1/books/search?q=RandomBook` | HTTP `200`, `books: []`, `"No Results Found"` | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-06` | Admin Role Access | Admin user can access `/admin/overview` | Seeded MySQL + Admin JWT | `GET /api/v1/admin/overview` with admin token | HTTP `200`, overview metrics | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-07` | Restrict Regular User from Admin | Customer blocked from admin endpoints | Customer JWT | `GET /api/v1/admin/overview` with customer token | HTTP `403`, `"Access Denied"` | HTTP `403`, `"Access Denied"` | **Pass** |
| `TC-EXP10-08` | Search Database Category (`Fantasy`) | Retrieve Fantasy books from DB | Seeded MySQL `ebooks` | `GET /api/v1/books/search?q=Fantasy` | HTTP `200`, Fantasy books returned | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-09` | Search Nonexistent Term (`Nonexistent`) | Confirm no match returns empty state | Seeded MySQL `ebooks` | `GET /api/v1/books/search?q=Nonexistent` | HTTP `200`, `"No Results Found"` | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-EXP10-10` | Upload & Catalog Integration (`Test Book`) | Published book appears in public search | Seeded MySQL + Admin JWT | `POST /api/v1/books` (`published`) then `GET /books/search?q=Test%20Book` | HTTP `201`, book searchable | Skipped (`MySQL server unavailable`) | **Not Run** |
| `TC-NLP-01` | Conversational NLP Search Parser | Parse natural language queries & price filters | None | Call `parseNaturalLanguageQuery` on 4 sample prompts | Extracted keywords, `maxPrice`, `freeOnly`, `sort` | All assertions passed | **Pass** |
| `TC-LIB-01` | Overdue Fine & Renewal Date Rules | Compute overdue days, fine (`₹5/day`), and `+14d` renewal | None | Call `calculateOverdueDays`, `calculateOverdueFine`, `computeRenewalDueDate` | Exact days, `30`, and `2026-12-24` | All assertions passed | **Pass** |
| `TC-COM-01` | Cart Summary & Coupon Math | Calculate subtotal, `KITAB10` 10% discount, total | None | Call `calculateCartSummary` | Subtotal `1000`, Discount `100`, Total `900` | Passed | **Pass** |
| `TC-PAY-01` | Dev Payment Adapter Verification | Verify success and simulated failure flows | None | Call `MockDevPaymentAdapter` `createIntent` & `verifyPayment` | `completed` on valid; `failed` on simulated fail | Passed | **Pass** |
| `TC-RBAC-01` | Phase 3 Endpoint Auth & Role Isolation | Block unauthenticated (`401`), unauthorized roles (`403`), bad payloads (`400`) | Express API running | Probe `/reader`, `/library`, `/sharing`, `/support`, `/admin/analytics` | `401`, `403`, `400` enforced | All assertions passed | **Pass** |
| `TC-GOV-01` | JavaScript-Only Compliance | Ensure zero TypeScript artifacts exist | Repo files | Run `node scripts/verify-no-ts.js` | Exit code `0` | Exit code `0` | **Pass** |
| `TC-FE-01` | Frontend Production Build | Bundle React/Vite/PDF.js/EPUB.js without errors | Client `node_modules` | Run `npm run build` in `client/` | Exit code `0`, `dist/` generated | Built 1,834 modules cleanly | **Pass** |
