# 4. Version Control Log — KitabGhar (Experiment 8)

- **Document ID**: `KG-SCM-04`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

> **Repository State Note**: Git (`git 2.55.0.windows.1`) is installed on the host, `.gitignore` is configured, and no `.git` directory has been initialized yet (`git log` reports `not a git repository`). No synthetic Git commit hashes are fabricated below; entries reflect phase milestones in the workspace.

| Item Name | Version | Changes Made | Author / Role | Date |
| :--- | :--- | :--- | :--- | :--- |
| `CI-GOV-01` (`AGENTS.md`, `docker-compose.yml`, `.env.example`) | `1.0` | Initial JavaScript-only governance, MySQL container, env templates | Engineering Team | 2026-12-16 |
| `CI-BE-01` & `CI-DB-01` (Phase 1) | `0.1.0` | Express core, Umzug migrator/seeder, Migrations `001`–`005`, Seeders `001`–`002` | Engineering Team | 2026-12-16 |
| `CI-FE-01` & `CI-BE-01` (Phase 2) | `0.2.0` | Editorial UI, Auth/RBAC, Uploads, Search, Cart/Checkout/Payments, Migration `006`, Seeder `003` | Engineering Team | 2026-12-16 |
| `CI-FE-01`, `CI-BE-01` & `CI-DB-01` (Phase 3) | `0.3.0` | PDF.js/EPUB.js Reader, Sync, Sharing, Institutional Library, NLP/Voice Search, Support, Analytics, Migration `007`, Seeder `004` | Engineering Team | 2026-12-16 |
| `CI-DOC-01`, `CI-DIA-01`, `CI-TST-01`, `CI-DOC-02` (Phase 4) | `1.0.0-docs` | Complete SE documentation, PlantUML/SVG/draw.io diagrams, Exp 10 automated tests, Admin Documentation Center | Engineering Team | 2026-12-16 |
