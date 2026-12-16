# 3. Change Request and Control Log — KitabGhar (Experiment 8)

- **Document ID**: `KG-SCM-03`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

> Only actual project phase changes executed during development are recorded; no external approvals are fabricated.

| Change ID | Description | Impact Analysis | Status | Implementation Details |
| :--- | :--- | :--- | :--- | :--- |
| `CR-001` | Establish JavaScript-only foundation, Docker Compose MySQL 8.4, 35 baseline tables, and React/Express shells (Phase 1) | Root config, `server/`, `client/`, `docs/` | Implemented (Phase 1) | Created `AGENTS.md`, `001`–`005` migrations, `001`–`002` seeders, health endpoint, and `verify-no-ts.js`. |
| `CR-002` | Implement full storefront, auth/RBAC, multi-format uploads, CSV import, cart/checkout, payment adapter, and dashboards (Phase 2) | Schema (`006` migration, `003` seeder), 16 route modules, 25+ React pages | Implemented (Phase 2) | Added `cookie-parser`, `multer`, `csv-parse`, `MockDevPaymentAdapter`, `RazorpayPaymentAdapter`, and editorial UI. |
| `CR-003` | Implement PDF.js/EPUB.js reader, MOBI adapter, progress sync, TTS, sharing, Institutional Library circulation, NLP/voice search, recommendations, support, and admin analytics (Phase 3) | Schema (`007` migration, `004` seeder), `pdfjs-dist`, `epubjs`, `nodemailer`, 5 new route modules | Implemented (Phase 3) | Added `007_phase3_features.js`, `BookReaderPage.jsx`, `LibraryDashboardPage.jsx`, `SupportTicketsPage.jsx`, and `phase3.test.js`. |
| `CR-004` | Author complete Phase 4 SE documentation, PlantUML/draw.io/SVG CASE diagrams, Exp 10 test suite, and Admin Documentation Center | `docs/**`, `scripts/render-diagrams.js`, `server/src/routes/adminRoutes.js`, `AdminDashboardPage.jsx` | Implemented (Phase 4) | Created 14 architecture docs, 13 `.puml`/`.svg` diagrams, 10 testing docs, 5 SCM docs, 5 risk docs, Exp 11 report, and Admin Docs viewer. |
