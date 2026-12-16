# 7. System Architecture — KitabGhar

- **Document ID**: `KG-ARCH-07`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Source of Truth**: `client/src/`, `server/src/`

---

## 1. Layered Full-Stack Architecture
```text
+-------------------------------------------------------------------+
|  FRONTEND: React 18 + Vite 7 + Tailwind CSS v3 (.jsx / .js ESM)   |
|  - Contexts: AuthContext, CartContext, ThemeContext               |
|  - Pages: Public Storefront, Customer Workspace, Reader (PDF/EPUB)|
|           Author Studio, Publisher Portal, Library Ops, Admin     |
|  - Services: Axios apiClient (withCredentials + Bearer token)     |
+---------------------------------+---------------------------------+
                                  | REST / JSON over HTTP(S)
                                  v
+-------------------------------------------------------------------+
|  BACKEND: Node.js 24 + Express 4 (.js ESM)                        |
|  - Security: Helmet, CORS allowlist, express-rate-limit, gzip     |
|  - Auth/RBAC: cookieParser, authenticate (JWT/cookie), authorize  |
|  - Validation: Joi schemas via validateRequest middleware         |
|  - Routing: Routes -> Controllers -> Services -> Sequelize Models |
|  - File Storage: Multer -> server/uploads/ (non-public streaming) |
|  - Error Handling: centralized ApiError + Sequelize/Multer mapper |
+---------------------------------+---------------------------------+
                                  | Sequelize 6 ORM + Pool
                                  v
+-------------------------------------------------------------------+
|  DATABASE: MySQL 8.4 (InnoDB, utf8mb4_unicode_ci)                 |
|  - 42 normalized tables across 7 Umzug ESM migrations             |
|  - Strict boundary between Digital Storefront & Physical Library  |
+-------------------------------------------------------------------+
```

## 2. Domain Isolation Architecture
- **Digital Storefront & Reader** (`books`, `uploads`, `cart`, `wishlist`, `orders`, `payments`, `subscriptions`, `reader`, `sharing`, `reviews`, `recommendations`) never modifies physical copy inventory or library circulation tables.
- **Institutional Physical Library** (`institutions`, `branches`, `librarians`, `library_members`, `physical_books`, `physical_book_copies`, `library_transactions`, `library_renewals`, `library_fines`, `library_bills`) enforces institution-level tenant isolation via `getActorInstitutionContext()` in `server/src/services/libraryService.js`.
- **Shared Core**: `users`, `roles`, `permissions`, `customer_profiles`, `login_credentials`, `notifications`, `audit_logs`, `support_tickets`, `system_settings`.

## 3. Security Architecture
- Passwords hashed with `bcryptjs` (`BCRYPT_SALT_ROUNDS=12`); refresh tokens, verification tokens, password reset tokens, and share tokens stored solely as SHA-256 hashes.
- JWT access tokens (`15m`) and HTTP-only `refreshToken` cookies (`7d`, `SameSite=Lax`, `Secure` in production).
- Uploaded eBooks (`PDF`/`EPUB`/`MOBI`) and support attachments are stored in `server/uploads/` with UUID filenames and streamed only after backend entitlement/ownership authorization.
