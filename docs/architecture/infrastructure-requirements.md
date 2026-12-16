# 4. Infrastructure Requirements — KitabGhar (Experiments 1 & 2)

- **Document ID**: `KG-ARCH-04`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 1 (`Infrastructure Required`, Page 1), Experiment 2 (`Operating Environment`, Page 4)

---

## 1. Local & Containerized Development Infrastructure
Defined in `docker-compose.yml` and `server/src/config/env.js`:
- **Runtime**: Node.js v24+ (ES Modules) running the Express API server (`PORT=5000`) and Vite dev/preview or static build server (`PORT=5173`).
- **Relational Database**: MySQL `8.4` (`mysql:8.4` Docker image) configured with `utf8mb4` / `utf8mb4_unicode_ci`, persistent volume `kitabghar_mysql_data`, and Sequelize connection pool (`DB_POOL_MAX=10`, `DB_POOL_ACQUIRE=30000`).
- **Database Administration (Optional Profile)**: `phpmyadmin:5.2` on port `8081` (`docker compose --profile tools up -d`).
- **Protected File Storage**: Local filesystem directories under `server/uploads/` (`ebooks/`, `covers/`, `imports/`, `support/`, `converted/`) outside public web roots, served exclusively through authenticated/authorized API controllers.

## 2. Production Infrastructure Specification (Experiment 1 Alignment)
To satisfy Experiment 1 scalability and Experiment 2 `< 3s` latency constraints in production:
- **Application Tier**: Multi-core container/VM nodes behind an HTTPS-terminating Load Balancer (Nginx / cloud ALB) enforcing TLS/SSL encryption (`secure: true` cookies when `NODE_ENV=production`).
- **Database Tier**: Managed MySQL 8+ instance with SSD storage, automated daily snapshots, and read replicas for analytics/search workloads.
- **Object Storage & CDN Adapter**: Configurable interface (`CLOUD_STORAGE_BUCKET`, `CLOUD_STORAGE_ACCESS_KEY`, `CDN_BASE_URL`) prepared in `server/src/services/integrationsService.js` for offloading static assets and encrypted eBook objects.

## 3. Client Operating Environment (Experiment 2 Alignment)
- **Operating Systems**: Windows, Linux, macOS, and modern mobile OS browsers.
- **Supported Browsers**: Chrome, Firefox, Edge, and Safari (HTML5 Canvas for `PDF.js`, Web Storage for theme persistence, Web Speech API where supported for TTS and voice search).
