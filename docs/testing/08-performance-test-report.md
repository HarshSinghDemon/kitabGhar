# 8. Performance Test Report — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-08`
- **Version**: `3.0` (Phase 5 Measured Benchmarks & Bundle Optimization)
- **Execution Date**: `2026-12-16`
- **Environment**: Windows (`win32`), Node.js `v24.19.0`, `127.0.0.1` ephemeral socket (concurrency `10` workers via [`scripts/benchmark-api.js`](../../scripts/benchmark-api.js))
- **Status**: **Partially Executed** (Backend middleware/routing/validation & Frontend Vite bundle optimization measured; Full MySQL database query benchmarks remain **Not Run** pending live MySQL 8+ provisioning)

---

## 1. Frontend Bundle & Asset Optimization Results (`npm run build`)

Applying `React.lazy()` + `Suspense` route code-splitting in `client/src/routes/AppRoutes.jsx` and Rollup `manualChunks` in `client/vite.config.js` resolved the pre-Phase 5 `> 500 kB` chunk warning:

| Metric | Before Phase 5 | After Phase 5 | Delta |
|---|---:|---:|---|
| Vite Build Time (`1,837` modules) | `10.27 s` | `4.73 s` | `-53.9%` |
| Initial Entry JS Bundle (`index-*.js`) | `1,303.59 kB` (`384.32 kB` gzip) | `158.83 kB` (`44.73 kB` gzip) | **`-87.8%` initial JS** |
| Shared React Vendor Chunk (`react-vendor`) | Bundled into main | `181.95 kB` (`59.98 kB` gzip) | Long-term cacheable |
| On-Demand Reader Chunks (`pdfjs`, `epubjs`) | Bundled eagerly | `450.71 kB` / `351.21 kB` | Loaded only on `/reader/:id` |
| Rollup `> 500 kB` Chunk Warning | Present | **None (0 warnings)** | Resolved |

---

## 2. Measured Backend Express Endpoint Benchmarks (`scripts/benchmark-api.js`)

Target SLA from Reference SRS (Experiment 2): normal application operations under `3,000 ms`.

| Benchmark Case | Requests (`c=10`) | Avg Latency | P95 Latency | Max Latency | Throughput | Process RSS |
|---|---:|---:|---:|---:|---:|---:|
| `GET /api/v1` (API Index Discovery, 200) | 100 | `6.70 ms` | `14.09 ms` | `15.92 ms` | `1,216.1 req/s` | `125.21 MB` |
| `GET /api/v1/admin/docs` (Auth/RBAC Guard, 401) | 100 | `12.83 ms` | `19.71 ms` | `19.88 ms` | `744.8 req/s` | `136.58 MB` |
| `GET /api/v1/books?minPrice=abc` (Joi Validation Guard, 400) | 100 | `12.93 ms` | `23.70 ms` | `23.79 ms` | `744.5 req/s` | `147.13 MB` |
| `GET /api/v1/users/notifications` (JWT Guard, 401) | 100 | `19.10 ms` | `37.50 ms` | `37.72 ms` | `499.3 req/s` | `146.06 MB` |
| `GET /api/v1/health` (DB ping failure check, 503) | 50 | `9.92 ms` | `12.47 ms` | `12.83 ms` | `859.0 req/s` | `146.21 MB` |

> **Honest Scope Note:** Because MySQL 8+ is unavailable in this environment, DB-backed query latencies (`SELECT` fulltext searches, Sequelize joins, issue/return transactions) remain **Not Run** and must be benchmarked against seeded MySQL after `npm run db:migrate && npm run db:seed`.

---

## 3. Caching & Query Optimization Applied

- **HTTP Public Cache Headers (`server/src/controllers/bookController.js`)**:
  - `GET /api/v1/books/homepage`: `Cache-Control: public, max-age=60, stale-while-revalidate=120`
  - `GET /api/v1/books`: `Cache-Control: public, max-age=30, stale-while-revalidate=60`
  - `GET /api/v1/books/:id/cover`: `Cache-Control: public, max-age=86400` + `X-Content-Type-Options: nosniff`
- **Nginx Static Bundle Caching (`deploy/nginx.conf.example`)**: Immutable `1y` cache on content-hashed `/assets/` artifacts.
- **Database Indexes**: Existing `001`–`007` migrations include fulltext (`ft_ebooks_search`) and composite indexes on `ebooks`, `library_transactions`, `notifications`, and `audit_logs`.
