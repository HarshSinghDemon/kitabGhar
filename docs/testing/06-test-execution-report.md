# 6. Test Execution Report — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-06`
- **Version**: `3.0` (Phase 5 Final Verification)
- **Execution Date**: `2026-12-16`
- **Environment**: Windows (`win32`), Node.js `v24.19.0`, npm `12.0.2`, Headless Microsoft Edge (MySQL 8+ not installed/running on `127.0.0.1:3306`)

---

## 1. Automated Execution Summary
| Command Executed | Total | Passed | Failed | Skipped / Not Run | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `node scripts/verify-no-ts.js` | 1 | 1 | 0 | 0 | Zero TypeScript files, configs, or `@types/*` deps found |
| `npm test` (`server/tests/*.test.js`) | 22 | 14 | 0 | 8 | 14 unit/security/RBAC/validation tests pass; 8 DB-backed Exp 10 tests skipped (`MySQL server unavailable on 127.0.0.1:3306`) |
| `npm run build` (`client/`) | 1 | 1 | 0 | 0 | 1,837 modules bundled cleanly in `4.73s` with code-splitting; main JS chunk `158.83 kB` (`44.73 kB` gzip) |
| Headless Edge Responsive & Render Suite | 7 | 7 | 0 | 0 | Verified rendered DOM & zero `ErrorBoundary` crashes at `1440px`, `1366px`, `768px`, and `375px` |
| `node scripts/benchmark-api.js` | 5 | 5 | 0 | 0 | Measured non-DB Express middleware/Joi/RBAC/health latencies (`avg 6.70–19.10 ms`, `499–1,216 req/s`) |

## 2. Detailed Automated Test Log (`node --test tests/*.test.js`)
| Test ID / Case | Result | Duration | Observations |
| :--- | :--- | :--- | :--- |
| `TC-EXP10-01` (`Exp 10 Test 1`) | **Not Run (Skipped)** | 8.53ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-02` (`Exp 10 Test 2`) | **Not Run (Skipped)** | 0.15ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-03` (`Exp 10 Test 3`) | **Pass** | 47.53ms | `POST /api/v1/auth/login` rejected empty fields with HTTP `400` |
| `TC-EXP10-04` (`Exp 10 Test 4`) | **Not Run (Skipped)** | 0.48ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-05` (`Exp 10 Test 5`) | **Not Run (Skipped)** | 0.14ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-06` (`Exp 10 Test 6`) | **Not Run (Skipped)** | 0.08ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-07` (`Exp 10 Test 7`) | **Pass** | 20.04ms | Customer JWT received `403 Access Denied` on `/api/v1/admin/overview` |
| `TC-EXP10-08` (`Exp 10 Test 8`) | **Not Run (Skipped)** | 0.24ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-09` (`Exp 10 Test 9`) | **Not Run (Skipped)** | 0.19ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-EXP10-10` (`Exp 10 Test 10`) | **Not Run (Skipped)** | 0.15ms | Requires live MySQL on `127.0.0.1:3306` |
| `TC-COM-01` (Cart & coupon calculation) | **Pass** | 0.31ms | Verified `subtotal=1000`, `discount=100`, `total=900` |
| `TC-PAY-01` (`MockDevPaymentAdapter`) | **Pass** | 0.37ms | Verified intent creation, success, and simulated failure |
| Sequelize models, migrations & seeders load | **Pass** | 9.01ms | 49 models, 7 migrations, 4 seeders imported cleanly |
| `TC-NLP-01` (`parseNaturalLanguageQuery`) | **Pass** | 1.23ms | Space exploration, AI, mystery under 500, free CS parsed |
| `TC-LIB-01` (Library overdue & renewal rules) | **Pass** | 1.42ms | Verified overdue days (`0`/`5`/`6`), fine (`₹30`), `+14d` renewal |
| Integration adapters registry check | **Pass** | 0.54ms | 9 adapters reported honest configuration status |
| `TC-RBAC-01` (Phase 3 API auth/RBAC/Joi) | **Pass** | 217.42ms | Verified `401`, `403`, `400`, `200` across reader/library/support/admin |
| `TC-SEC-01` (`institutional_admin` isolation) | **Pass** | 49.41ms | `institutional_admin` JWT blocked (`403`) from `/api/v1/admin/overview` |
| `TC-VAL-01` (Admin Joi validation guards) | **Pass** | 46.02ms | Malformed `/admin/roles`, `/admin/categories`, `/admin/announcements` -> `400` |
| `TC-VAL-02` (Support Joi validation guard) | **Pass** | 9.71ms | Malformed `/support/tickets` -> `400 Validation failed` |
| `TC-SEC-02` (Helmet headers & cover traversal) | **Pass** | 20.76ms | Verified `nosniff`, absent `X-Powered-By`, `?file=../../.env` -> `404` |
| `TC-SEC-03` (Price filter injection guard) | **Pass** | 5.44ms | `GET /api/v1/books?minPrice=10%20OR%201=1` -> `400 Validation failed` |

## 3. Headless Browser Responsiveness Verification (Microsoft Edge)
| Viewport Target | Route | Rendered DOM Bytes | Brand & Header Present | ErrorBoundary Triggered |
| :--- | :--- | :---: | :---: | :---: |
| Desktop `1440x900` | `/` | 15,728 | Yes | No |
| Laptop `1366x768` | `/explore` | 15,272 | Yes | No |
| Tablet `768x1024` | `/categories` | 9,244 | Yes | No |
| Tablet `768x1024` | `/login` | 11,079 | Yes | No |
| Mobile `375x812` | `/explore` | 15,272 | Yes | No |
| Mobile `375x812` | `/about` | 11,964 | Yes | No |
| Mobile `375x812` | `/faq` | 11,191 | Yes | No |
