# 5. Risk Monitoring Report — KitabGhar (Experiment 8)

- **Document ID**: `KG-RSK-05`
- **Version**: `2.0`
- **Monitoring Date**: `2026-12-16`

---

## 1. Status of Previously Identified Risks (from Phase 1)
| Phase 1 Risk | Status in Phase 4 | Evidence |
| :--- | :--- | :--- |
| Accidental TypeScript introduction | **Mitigated (Verified)** | `node scripts/verify-no-ts.js` passed across all 4 phases. |
| Mixing Storefront & Library workflows | **Mitigated (Verified)** | Separate DB tables, services (`commerceService.js` vs `libraryService.js`), and routes. |
| Plaintext password leakage | **Mitigated (Verified)** | `login_credentials` stores `password_hash` via `bcryptjs` only; secret fields excluded by default scope. |
| Local MySQL / Docker unavailability | **Active (Unresolved)** | Local host still lacks MySQL/Docker; `8` DB-backed tests in `experiment10.test.js` skipped honestly. |
| Response time > 3s / large bundle | **Monitoring** | `vite build` noted main JS chunk > 500 kB due to `pdfjs-dist`/`epubjs`; load tests pending live MySQL. |

## 2. Newly Discovered Risks in Phases 2–4
- **`RSK-10` / `RSK-11` (Unconfigured External Services)**: Razorpay, SMTP, Calibre MOBI converter, external AI, and OPDS endpoints are unconfigured until Phase 5 credentials are provided; development adapters prevent runtime crashes.
- **`AUD-04` (Uninitialized Git Repo)**: `.git` has not yet been initialized in `c:\KitabGhar`; must run `git init` and create initial baseline commit in Phase 5.

## 3. Recommendations for Phase 5
1. Provision MySQL 8.4 (`docker compose up -d mysql`) and run all migrations, seeders, and full `experiment10.test.js`.
2. Implement automated `mysqldump` backups and `React.lazy()` code splitting for `BookReaderPage` & `LibraryDashboardPage`.
3. Initialize Git version control and supply credentials for any external services targeted for deployment.
