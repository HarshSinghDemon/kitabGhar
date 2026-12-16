# 1. Software Configuration Management (SCM) Plan — KitabGhar (Experiment 8)

- **Document ID**: `KG-SCM-01`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 8 (`SCM Plan`, Page 16)

---

## 1. SCM Objectives
Establish systematic version control, baseline identification, change impact analysis, configuration auditing, and backup/recovery procedures across all KitabGhar source code, Sequelize migrations, CASE diagrams, and documentation artifacts.

## 2. Configuration Items (CIs) Under Control
All files in `AGENTS.md`, `client/`, `server/`, `docs/`, `scripts/`, `docker-compose.yml`, `.env.example`, and `.gitignore` (excluding `node_modules/`, `dist/`, `.env`, and runtime `server/uploads/`).

## 3. Version Control Procedures (Git)
- **VCS**: Git (`git version 2.55.0.windows.1` available on host; `.gitignore` configured). *(Note: `.git` repository initialization is scheduled prior to remote push in Phase 5).*
- **Branch Strategy**: `main` (protected release baseline), `develop` (integration), and short-lived feature branches (`feat/<module>`, `fix/<defect-id>`).
- **Commit Convention**: Semantic prefix (`feat:`, `fix:`, `docs:`, `db:`, `test:`).

## 4. Change Control Process
1. **Submission**: Log proposed change in `03-change-request-control-log.md` with scope and rationale.
2. **Impact Analysis**: Assess impact across database migrations (`up`/`down` reversibility), API contracts, RBAC, and frontend routes.
3. **Approval**: Reviewed by Configuration Manager / Lead Architect before merging into `main`.
4. **Verification**: Run `node scripts/verify-no-ts.js`, `npm test` (`server/`), and `npm run build` (`client/`).

## 5. Roles & Responsibilities
- **SCM Manager**: Maintains baselines, change logs, and runs configuration audits.
- **Developers**: Follow `AGENTS.md` JS-only standards and supply reversible Umzug `.js` migrations.
- **QA Reviewers**: Verify automated tests and RTM alignment before release tagging.

## 6. Auditing & Backup/Recovery
- **Configuration Audits**: Executed per phase gate using `scripts/verify-no-ts.js` and directory/dependency inspection.
- **Backup & Recovery**: MySQL data persisted on Docker volume `kitabghar_mysql_data` with scheduled `mysqldump` backups in production; protected uploads under `server/uploads/` backed up to object storage when configured.
