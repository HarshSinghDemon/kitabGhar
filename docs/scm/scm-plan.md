# Software Configuration Management (SCM) Plan (Experiment 8)

## 1. SCM Objectives
Maintain integrity, version traceability, and strict JavaScript-only compliance across all KitabGhar code, database migrations, and documentation artifacts.

## 2. Configuration Identification
| CI Prefix | Artifact Category | Location | Versioning Strategy |
| :--- | :--- | :--- | :--- |
| `CI-GOV` | Engineering Governance | `AGENTS.md`, `.env.example`, `docker-compose.yml` | Semantic (`v1.x.y`) via Git |
| `CI-FE` | React Frontend | `client/src/**` | Semantic (`v1.x.y`) via Git |
| `CI-BE` | Express Backend | `server/src/**` | Semantic (`v1.x.y`) via Git |
| `CI-DB` | Migrations & Seeders | `server/src/migrations/*.js`, `server/src/seeders/*.js` | Sequential (`001_...`, `002_...`) |
| `CI-DOC` | Academic & Design Docs | `docs/**` | Phase-tagged (`Phase 1`, `Phase 2`) |

## 3. Version Control & Change Control Process
- **VCS**: Git with `.gitignore` blocking secrets (`.env`), `node_modules/`, build outputs (`client/dist/`), and uploaded binaries (`server/uploads/*`).
- **Branching Model**: `main` (stable releases) -> `phase-1-foundation`, `phase-2-core-features`, feature branches.
- **Change Control**: Schema modifications MUST introduce a forward migration (`up`) and clean rollback (`down`) tested against MySQL.
- **Configuration Audit**: Automated check via `node scripts/verify-no-ts.js` before every phase sign-off to guarantee zero TypeScript leakage.

## 4. Initial Version Control Log
| Version | Date | Author | Summary of Changes |
| :--- | :--- | :--- | :--- |
| `0.1.0` | Phase 1 | Engineering Team | Initial architecture, `AGENTS.md`, Express + Sequelize foundation, 5 normalized migrations (35 tables), React/Vite/Tailwind shell, and Exp 1–11 documentation. |
