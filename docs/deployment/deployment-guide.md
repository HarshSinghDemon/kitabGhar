# KitabGhar — Production Deployment Guide

**Version:** 1.0  
**Last Updated:** 2026-12-16  
**Architecture:** JavaScript-only React (Vite `client/dist`) + Node.js Express ESM (`server/src/server.js`) + MySQL 8.4 (`kitabghar_db`)

---

## 1. Prerequisites

| Component | Minimum Requirement | Verification Command |
|---|---|---|
| Node.js | `v20.x` LTS or `v24.x` (tested on `v24.19.0`) | `node -v` |
| npm | `v10+` | `npm -v` |
| MySQL Server | MySQL `8.0` / `8.4` (`utf8mb4_unicode_ci`) | `mysql --version` |
| Process Manager | PM2 or systemd | `pm2 -v` |
| Reverse Proxy | Nginx `1.22+` with TLS | `nginx -v` |
| Optional Calibre CLI | `ebook-convert` for MOBI browser conversion | `ebook-convert --version` |

---

## 2. Environment Configuration

Copy the secret-free templates and generate cryptographically strong secrets (minimum 64 hex characters for JWT secrets):

```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Mandatory Production Variables (`server/.env`)

```dotenv
NODE_ENV=production
PORT=5000
HOST=127.0.0.1
API_PREFIX=/api/v1
CLIENT_URL=https://kitabghar.example.com
CORS_ORIGINS=https://kitabghar.example.com

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=kitabghar_db
DB_USER=kitabghar_app
DB_PASSWORD=<STRONG_MYSQL_PASSWORD>
DB_SSL=true

JWT_ACCESS_SECRET=<64_CHAR_RANDOM_HEX>
JWT_REFRESH_SECRET=<DIFFERENT_64_CHAR_RANDOM_HEX>
BCRYPT_SALT_ROUNDS=12

UPLOAD_DIR=/var/lib/kitabghar/uploads
MAX_FILE_SIZE_MB=50
```

> **Security Notes:**
> - With `NODE_ENV=production`, Express enables `app.set('trust proxy', 1)` (`server/src/middleware/security.js`), sets `secure: true` on HTTP-only auth cookies (`server/src/utils/tokens.js`), and enforces stricter rate limiting (`20` requests / 15 min on `/auth/login`, `/register`, `/forgot-password`, `/reset-password`).
> - Never point `UPLOAD_DIR` inside `client/dist/` or any web-served static root.

### Frontend Production Build Variables (`client/.env`)

```dotenv
VITE_API_BASE_URL=https://kitabghar.example.com/api/v1
VITE_APP_NAME=KitabGhar
```

---

## 3. Build & Startup Sequence

```bash
# 1. Verify zero TypeScript artifacts exist
node scripts/verify-no-ts.js

# 2. Install production dependencies
cd server && npm ci --omit=dev
cd ../client && npm ci

# 3. Run MySQL schema migrations (and seed roles/plans once)
cd ../server
npm run db:test
npm run db:migrate
npm run db:seed

# 4. Build optimized Vite frontend bundle (code-split chunks)
cd ../client
npm run build

# 5. Start API server via PM2 (or systemd)
cd ../server
pm2 start src/server.js --name kitabghar-api
pm2 save
```

For static SPA hosting providers (e.g., Netlify, Cloudflare Pages), copy `client/dist/` together with `client/public/_redirects` (`/* /index.html 200`). For Nginx reverse proxy deployments, use [`deploy/nginx.conf.example`](../../deploy/nginx.conf.example).

---

## 4. Optional External Integration Credentials

External integrations remain safely disabled or in local development mode until credentials are supplied:

| Integration | Environment Keys | Current Behavior Without Keys |
|---|---|---|
| Razorpay Live Payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Falls back to `MockDevPaymentAdapter` for development testing; webhook signature checks require live secret |
| SMTP Transactional Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Logs local email preview metadata cleanly without external delivery |
| Cloud Object Storage & CDN | `CLOUD_STORAGE_BUCKET`, `CLOUD_STORAGE_REGION`, `CLOUD_STORAGE_ENDPOINT`, `CLOUD_STORAGE_ACCESS_KEY`, `CLOUD_STORAGE_SECRET_KEY`, `CDN_BASE_URL` | Stores uploads privately in `UPLOAD_DIR` streamed via backend authorization checks |
| MOBI Browser Conversion | `MOBI_CONVERTER_BIN` | Stores MOBI files securely and provides authorized file downloads with honest format notice |
| AI Recommendations / Translation / Partner Library | `AI_RECOMMENDATION_*`, `TRANSLATION_API_*`, `PARTNER_BOOKSTORE_*`, `EXTERNAL_LIBRARY_*` | Uses built-in rule-based recommendation engine and shows unconfigured status in `/integrations/status` |

---

## 5. Health Check Verification

After Nginx and Node.js start:

```bash
curl -fsS https://kitabghar.example.com/api/v1/health
```

Expected response when MySQL is healthy: HTTP `200` with `{ "success": true, "data": { "status": "ok", "database": "connected" } }`. If MySQL is unreachable, it returns HTTP `503`.
