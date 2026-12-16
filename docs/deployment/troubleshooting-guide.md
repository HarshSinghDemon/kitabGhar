# KitabGhar — Operations & Troubleshooting Guide

**Version:** 1.0  
**Last Updated:** 2026-12-16

---

## 1. Database Connection Refused (`ECONNREFUSED 127.0.0.1:3306`)

- **Symptom**: `node server/src/scripts/checkDb.js` or `/api/v1/health` returns `503` / `connect ECONNREFUSED 127.0.0.1:3306`.
- **Root Cause**: MySQL 8 service or Docker container (`kitabghar-mysql`) is not running or listens on another port.
- **Resolution**:
  - Docker: `docker compose up -d mysql` and wait for `healthy` status (`docker compose ps`).
  - Native Windows/Linux MySQL: Start the MySQL80/mysqld service and verify `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `server/.env`.

---

## 2. Authentication Cookies Not Sent Over HTTPS or Proxy

- **Symptom**: `/api/v1/auth/login` succeeds (`200`), but subsequent `/api/v1/auth/me` calls return `401`.
- **Root Cause**:
  1. Browser origin mismatch in `CORS_ORIGINS` (`server/.env`).
  2. Reverse proxy terminates TLS without setting `X-Forwarded-Proto https`, causing Express `secure: true` cookies in `NODE_ENV=production` to mismatch.
- **Resolution**:
  - Ensure `CORS_ORIGINS` matches exact frontend scheme + host + port (`https://kitabghar.example.com`).
  - Ensure Nginx forwards `proxy_set_header X-Forwarded-Proto $scheme;` (`server/src/middleware/security.js` enables `trust proxy` automatically in production).

---

## 3. Rate Limit (`429 Too Many Requests`)

- **Symptom**: `/api/v1/auth/login` returns `429` after repeated retries.
- **Root Cause**: `authLimiter` allows 20 requests per 15 minutes per client IP in production (`120` in non-production) to mitigate brute-force attacks.
- **Resolution**: Wait for the 15-minute window reset; behind a load balancer, ensure `X-Forwarded-For` is passed so users do not share the proxy IP bucket.

---

## 4. Uploaded eBook Files or Covers Return `404` / `403`

- **Symptom**: Book reader fails to load PDF/EPUB stream or cover returns `404`.
- **Root Cause**: `UPLOAD_DIR` mismatch across restarts, or user lacks verified entitlement (`free`, active subscription, completed purchase, or active institutional access).
- **Resolution**:
  - Verify `UPLOAD_DIR` points to persistent storage containing `books/` and `covers/`.
  - For `.mobi` files, browsers cannot natively parse Mobipocket streams; configure `MOBI_CONVERTER_BIN` (Calibre `ebook-convert`) or allow users to use authorized `.mobi` file download fallback.

---

## 5. TypeScript Accidental Contamination Check

- **Symptom**: Any pull request or generator adds `.ts`/`.tsx`/`tsconfig.json` or `@types/*`.
- **Resolution**: Run `node scripts/verify-no-ts.js` immediately and remove prohibited artifacts before merging, per `AGENTS.md`.
