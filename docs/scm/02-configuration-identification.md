# 2. Configuration Identification Document — KitabGhar (Experiment 8)

- **Document ID**: `KG-SCM-02`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

## 1. Versioning Strategy
- **Application & Packages (`client/package.json`, `server/package.json`)**: Semantic Versioning (`MAJOR.MINOR.PATCH`, currently `1.0.0`).
- **Database Schema (`server/src/migrations/`, `server/src/seeders/`)**: Sequential numeric prefixes (`001_` through `007_` migrations; `001_` through `004_` seeders).
- **Documents & Diagrams (`docs/`)**: Document ID (`KG-<AREA>-<NN>`) + Phase version (`1.0`, `2.0`).

## 2. Configuration Item Inventory
| CI ID | Configuration Item Name | Path / Pattern | Current Version |
| :--- | :--- | :--- | :---: |
| `CI-GOV-01` | Engineering Rules & Environment Templates | `AGENTS.md`, `.env.example`, `.gitignore`, `docker-compose.yml` | `2.0` |
| `CI-FE-01` | React + Vite Storefront, Reader & Dashboards | `client/src/**`, `client/package.json`, `client/vite.config.js` | `1.0.0` |
| `CI-BE-01` | Express API, Services, Controllers & Middleware | `server/src/**`, `server/package.json` | `1.0.0` |
| `CI-DB-01` | Sequelize Models & Umzug ESM Migrations/Seeders | `server/src/models/*.js`, `server/src/migrations/*.js`, `server/src/seeders/*.js` | `007` / `004` |
| `CI-TST-01` | Automated JavaScript Test Suites | `server/tests/*.test.js`, `server/src/scripts/verifyPhase2Api.js` | `2.0` |
| `CI-SCR-01` | Governance & Diagram Tooling | `scripts/verify-no-ts.js`, `scripts/generate-seed-assets.js`, `scripts/render-diagrams.js` | `2.0` |
| `CI-DOC-01` | Architecture, Data Dictionary & Master Spec | `docs/KITABGHAR-SOFTWARE-PROJECT-DOCUMENTATION.md`, `docs/architecture/*.md` | `2.0` |
| `CI-DIA-01` | PlantUML, draw.io & Rendered SVG Diagrams | `docs/diagrams/source/*`, `docs/diagrams/rendered/*.svg` | `2.0` |
| `CI-DOC-02` | Testing, SCM & Risk Suites | `docs/testing/*.md`, `docs/scm/*.md`, `docs/risk-management/*.md` | `2.0` |
