# 12. Non-Functional Requirements — KitabGhar (Experiment 2)

- **Document ID**: `KG-ARCH-12`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 2 (`Non-Functional Requirements`, `Design Constraints`, Pages 3–4)

---

| NFR ID | Quality Attribute | Requirement Specification | KitabGhar Implementation |
| :--- | :--- | :--- | :--- |
| **NFR-01** | **Performance** | Operations must respond in under **3 seconds** under expected multi-user load. | Composite MySQL indexes (`idx_ebooks_title`, `ft_ebooks_search`, `idx_library_transactions_due_status`), Sequelize connection pool (`DB_POOL_MAX=10`), gzip compression (`compression` middleware), and paginated queries (`limit` <= 48/50). |
| **NFR-02** | **Security & Privacy** | Industry-standard encryption, authentication, RBAC, and zero plaintext password storage. | `bcryptjs` hashing (`BCRYPT_SALT_ROUNDS=12`), HTTP-only refresh cookies (`SameSite=Lax`, `Secure` in prod), JWT access tokens, Helmet headers, CORS allowlisting, `express-rate-limit` (300 req/15m), Joi validation, and protected file streaming outside public static paths. |
| **NFR-03** | **Availability** | Continuous database & API availability with graceful degradation telemetry. | `GET /api/v1/health` checks MySQL connectivity without crashing on transient DB outages (`503 degraded`); Docker Compose MySQL healthcheck (`mysqladmin ping`). |
| **NFR-04** | **Scalability** | Support horizontal API scaling and cloud storage offloading. | Stateless Express API using JWT + external MySQL state; adapter interfaces prepared in `integrationsService.js` for object storage and CDN delivery. |
| **NFR-05** | **Reliability** | Prevent data corruption during concurrent purchases, syncs, and library circulation. | Sequelize ACID transactions with `LOCK.UPDATE` row locks on `library_members`, `physical_book_copies`, `library_transactions`, and `reading_progress` (`version` & `clientTimestamp` conflict guard). |
| **NFR-06** | **Compliance & Governance** | Strict JavaScript-only codebase and data privacy separation. | `AGENTS.md` + `scripts/verify-no-ts.js` enforce `.js`/`.jsx` only; `libraryService.js` enforces institution-level isolation (`403` on cross-institution access). |
| **NFR-07** | **Auditability** | Trace critical security, commerce, moderation, and library events. | `audit_logs` table populated via `recordAuditLog()` across auth, book management, orders, payments, sharing, library circulation, and admin updates; viewable in Admin Dashboard. |
| **NFR-08** | **Support & Accessibility** | Customer support workflow and inclusive reading experience. | `support_tickets` + `support_messages` with permitted file attachments; Web Speech TTS, keyboard shortcuts, Light/Dark/Sepia/High-Contrast themes, and dyslexia-friendly typography. |
