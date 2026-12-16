# 4. Risk Response Plan — KitabGhar (Experiment 8)

- **Document ID**: `KG-RSK-04`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

## High-Priority Risk Response Actions

| Risk ID | Response Type | Concrete Action Plan | Contingency Action if Realized | Target Phase |
| :--- | :--- | :--- | :--- | :--- |
| `RSK-01` (Database Failure) | **Mitigation + Contingency** | Provision MySQL 8.4 via `docker-compose.yml` or managed cloud RDS; monitor `/api/v1/health` externally. | API returns `503` degraded cleanly without crashing Node process; failover to backup DB instance. | Phase 5 |
| `RSK-03` (File Storage Failure) | **Transfer + Mitigation** | Configure `CLOUD_STORAGE_BUCKET` (S3/R2) adapter for redundant storage alongside SHA-256 integrity checks. | Restore binary objects from replicated bucket or author source copies. | Phase 5 |
| `RSK-07` (Copyright Violations) | **Avoidance + Mitigation** | Require author/publisher account verification, keep uploads `draft` until published, stream files only to entitled users, and enforce expiring share links. | Archive flagged book immediately, revoke all `book_shares`, and log takedown in `audit_logs`. | Phase 3 (Controls) / Phase 5 (Policy) |
| `RSK-09` (Performance Issues) | **Mitigation** | Split `pdfjs-dist` / `epubjs` chunks via `React.lazy()` and run Phase 5 MySQL load tests (`< 3s` SLA). | Add Redis query caching and read replicas if search latency exceeds 1s under load. | Phase 5 |
