# 8. Technology Stack — KitabGhar

- **Document ID**: `KG-ARCH-08`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Governance Rule**: `AGENTS.md` (JavaScript-Only Enforcement)

---

## 1. Strict JavaScript-Only Policy
Per `AGENTS.md`, **100% of KitabGhar source and configuration files use `.js` and `.jsx` exclusively**. TypeScript (`.ts`, `.tsx`, `.mts`, `.cts`, `.d.ts`, `tsconfig.json`, `typescript`, `@types/*`) is prohibited and verified automatically via `node scripts/verify-no-ts.js`.

## 2. Frontend Dependencies (`client/package.json`)
| Package | Version | Role |
| :--- | :--- | :--- |
| `react`, `react-dom` | `^18.3.1` | Component UI library |
| `react-router-dom` | `^7.1.1` | Client-side routing and protected route guards |
| `axios` | `^1.7.9` | HTTP client with cookie credentials & token interceptors |
| `lucide-react` | `^0.469.0` | Accessible vector icons |
| `pdfjs-dist` | `^5.6.205` (installed) | Client-side PDF canvas rendering, text extraction & outline parsing |
| `epubjs` & `jszip` | `^0.3.93` | Client-side EPUB rendering, CFI location tracking & search |
| `vite`, `@vitejs/plugin-react` | `^7.3.8` / `^4.3.4` | Build tool & dev server |
| `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.17` | Utility CSS styling & multi-theme support |

## 3. Backend Dependencies (`server/package.json`)
| Package | Version | Role |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | REST API framework |
| `sequelize` & `mysql2` | `^6.37.5` / `^3.11.5` | MySQL 8+ ORM & connection pooling |
| `umzug` | `^3.8.2` | Pure ESM `.js` migration & seeder runner |
| `joi` | `^17.13.3` | Request `body`, `query`, and `params` schema validation |
| `bcryptjs` & `jsonwebtoken` | `^2.4.3` / `^9.0.2` | Salted password hashing & JWT signing/verification |
| `cookie-parser` | `^1.4.7` | HTTP-only session cookie parsing |
| `helmet`, `cors`, `express-rate-limit`, `compression`, `morgan` | Latest compatible | Security headers, CORS, rate limiting, gzip, HTTP logging |
| `multer` | `^2.5.0` | Multipart uploads for eBooks, covers, CSVs, and support files |
| `csv-parse` | `^7.0.3` | Bulk metadata CSV parsing |
| `nodemailer` | `^8.0.x` | Configurable SMTP & local dev-outbox email adapter |
