# KitabGhar — Engineering Governance & Agent Rules (`AGENTS.md`)

This document defines mandatory, non-negotiable engineering rules for **KitabGhar — Ebook Management System**. Every contributor and automated agent MUST adhere to these constraints across all phases of development.

---

## 1. Non-Negotiable Technology Rule: JavaScript ONLY

This project **MUST USE JAVASCRIPT ONLY**.

### Allowed Stack
- **Frontend**: React, Vite, JavaScript (`.js`, `.jsx`), Tailwind CSS
- **Backend**: Node.js, Express, JavaScript (`.js`), ES Modules (`"type": "module"`)
- **Database**: MySQL 8+, Sequelize ORM (models, migrations, seeders written in pure `.js`)

### Strictly Prohibited
- TypeScript, TSX, or any type-annotation syntax in source or config files
- `.ts`, `.tsx`, `.mts`, `.cts`, `.d.ts` files anywhere in the repository
- `tsconfig.json`, `jsconfig.json` with TypeScript compiler options, or `vite.config.ts` / `tailwind.config.ts`
- Any `typescript` package or `@types/*` dependency in `package.json` (dependencies or devDependencies)
- TypeScript project templates

**Enforcement**: Before concluding any task or phase, scan the entire repository for prohibited extensions (`.ts`, `.tsx`, `.mts`, `.cts`, `.d.ts`), `tsconfig.json`, `typescript`, and `@types/` dependencies.

---

## 2. Dual-System Domain Separation Rule

KitabGhar preserves and integrates two distinct workflows derived from `docs/reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf`:

1. **Digital eBook Management Platform (Storefront & Reader)**
   - Users, Customers, Authors/Publishers, Administrators
   - eBook catalog, categories, tags, multi-format files (PDF, EPUB, MOBI), bulk imports
   - Shopping cart, wishlist, orders, payments, subscriptions, personal digital library
   - Online reader, reading progress, bookmarks, annotations, sharing, TTS, dark mode, AI recommendations

2. **Institutional Library Management System (Physical Circulation)**
   - Institutions, branches, librarians, students, faculty, library member records
   - Physical book catalog & copies (Study Books, Journals, Magazines)
   - Issuing, returning, renewals, due dates, fine calculation, penalties, bills, library reports

**Mandatory Boundary**: Physical library circulation (`library_transactions`, `library_renewals`, `library_fines`, `library_bills`) and digital purchasing (`orders`, `order_items`, `payments`, `subscriptions`, `personal_libraries`) MUST remain separate workflows in routes, services, controllers, and database tables.

---

## 3. Architecture & Code Organization

```text
KitabGhar/
  client/                 # React + Vite + Tailwind CSS (.jsx / .js)
    src/
      components/         # Reusable UI components
      contexts/           # React Context providers (Auth, Theme, etc.)
      hooks/              # Custom hooks
      layouts/            # Page layout shells
      pages/              # Route-level page modules
      routes/             # Client routing definitions
      services/           # API client & domain service wrappers
  server/                 # Node.js + Express + Sequelize (.js ESM)
    src/
      config/             # Environment & database configuration
      controllers/        # HTTP request/response handlers
      database/           # Sequelize connection, Umzug migrator & seeder runners
      middleware/         # Auth, RBAC, error handling, validation, logging
      migrations/         # JavaScript ESM Sequelize migrations
      models/             # Sequelize ORM models & associations
      routes/             # Express route definitions
      seeders/            # JavaScript ESM database seeders
      services/           # Business logic layer
      utils/              # Pure helpers & custom errors
      validators/         # Request validation schemas
  docs/                   # Academic & technical documentation (Experiments 1–11)
  scripts/                # Verification & automation scripts (.js)
```

### Coding Standards
- Use **ES Modules** (`import` / `export`) consistently in both `client/` and `server/`.
- Never store plaintext passwords; always hash with `bcryptjs` or `argon2` / `scrypt`.
- Never hardcode secrets or credentials; load via environment variables with `.env.example` kept secret-free.
- Centralize error handling (`errorHandler` middleware) and input validation (`validators/`).
- Do not substitute mock data for real database/API architecture.
- Maintain clean separation of concerns: Routes -> Validators -> Controllers -> Services -> Models.
