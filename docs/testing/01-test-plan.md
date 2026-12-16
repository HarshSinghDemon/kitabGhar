# 1. Test Plan — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-01`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 7 (`Test Plan`, Page 14), Experiment 10 (Pages 20–21)

---

## 1. Testing Objectives
Validate that KitabGhar meets all functional, security, RBAC, data-integrity, and accessibility requirements across its Digital eBook Platform and Institutional Library System using pure JavaScript testing tools.

## 2. Scope
- **In Scope**: Authentication & RBAC, Joi input validation, Search & NLP parser, eBook uploads & catalog, Cart/Checkout/MockDevPaymentAdapter, Online Reader (`PDF.js`/`EPUB.js`), Institutional Library fine/renewal/circulation rules, Notifications, Support, and Admin Analytics.
- **Out of Scope (Pending External Provisioning)**: Live MySQL integration execution in environments without MySQL 8+, live Razorpay signature round-trips, live SMTP delivery, and Calibre MOBI binary conversion.

## 3. Testing Types
1. **Unit Testing**: Pure functions (`nlpSearchParser.js`, `libraryRules.js`, `calculateCartSummary`, `MockDevPaymentAdapter`, Joi schema validation).
2. **Integration Testing**: HTTP API contract tests (`node --test` against Express `createApp()`), RBAC isolation, Sequelize model/migration loading.
3. **System & End-to-End Testing**: Full MySQL-backed workflows (Phase 5 once MySQL 8+ is provisioned).
4. **Performance & UAT**: Verification of `< 3s` response target (Exp 2) and stakeholder sign-off.

## 4. Roles, Responsibilities & Tools
| Role | Responsibility | Tools Used |
| :--- | :--- | :--- |
| QA Lead / Test Engineer | Maintain test plan, test cases, RTM, execution reports | `node --test` (`node:test`, `node:assert/strict`), `fetch` |
| Backend Engineer | Maintain unit/API tests & Sequelize test fixtures | Node.js v24, Express `createApp()`, Sequelize |
| Frontend Engineer | Verify Vite builds, component rendering & responsive layouts | Vite 7 (`npm run build`) |

## 5. Schedule & Milestones
- **Milestone 1 (Phase 1–3)**: Automated unit, RBAC, model/migration load, and Vite build verification (**Completed**).
- **Milestone 2 (Phase 4)**: Complete Experiment 7 & 10 documentation and automated test suite (**Completed**).
- **Milestone 3 (Phase 5)**: Execute skipped DB-dependent tests against live MySQL 8.4, run performance & UAT sign-off (**Pending MySQL provisioning**).
