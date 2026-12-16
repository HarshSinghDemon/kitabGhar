# 03. System Architecture — KitabGhar

## 1. Architectural Pattern
KitabGhar follows a **layered, modular client-server architecture** using pure ES Module JavaScript across all layers:

```text
[ React + Vite + Tailwind CSS Client (JSX) ]
                   │
                   │ HTTPS / JSON (Axios + Vite Proxy in dev)
                   ▼
[ Express.js API Gateway & Middleware Layer ]
   ├── Security (Helmet, CORS, Rate Limit, Compression)
   ├── Request Validation (Joi Schemas)
   ├── Authentication & RBAC (JWT + Role/Permission Guards)
   ├── Routes -> Controllers -> Services
   └── Centralized Error Handler (ApiError + Sequelize Error Mapping)
                   │
                   │ Sequelize ORM (Connection Pool)
                   ▼
[ MySQL 8.4 Relational Database (InnoDB, utf8mb4) ]
```

## 2. Strict Workflow Separation
Although both domains share the centralized Identity & Access Management (`users`, `roles`, `permissions`, `login_credentials`) and Operations (`notifications`, `audit_logs`, `support_tickets`) layers, their business workflows are strictly isolated:

1. **Digital Storefront & Reader Workflow**
   - Entities: `ebooks`, `ebook_files`, `cart_items`, `wishlist_items`, `orders`, `order_items`, `payments`, `subscriptions`, `personal_libraries`, `reading_progress`, `bookmarks`, `annotations`, `reviews`.
   - Ownership is granted via digital purchase, subscription entitlement, or free license.
2. **Institutional Physical Library Workflow**
   - Entities: `institutions`, `branches`, `librarians`, `library_members`, `student_profiles`, `faculty_profiles`, `physical_books`, `physical_book_copies`, `library_transactions`, `library_renewals`, `library_fines`, `library_bills`.
   - Custody is tracked per physical copy (`rack_no`, `copy_code`) with issue/renew/return state transitions, overdue fine calculations, and bill settlements.

## 3. Security & Non-Functional Architecture
- **Authentication & Passwords**: Passwords stored exclusively as salted `bcrypt` hashes inside `login_credentials` (`password_hash`); default Sequelize scopes exclude `passwordHash` and `refreshTokenHash`.
- **RBAC**: Every protected endpoint enforces `authenticate` (JWT verification) followed by `authorizeRoles(...)` or `authorizePermissions(...)`.
- **Performance Target (< 3s Constraint from Exp 2)**: Indexed foreign keys and composite lookup indexes (`idx_ebooks_title`, `idx_library_transactions_due_status`, etc.), HTTP compression, and connection pooling (`DB_POOL_MAX=10`).
- **Auditability & Reliability**: Dedicated `audit_logs` table, structured error payloads, graceful HTTP/DB shutdown handlers, and `/api/v1/health` live telemetry.

## 4. AI Recommendation & Advanced Search Readiness (Experiment 11)
The database and service boundaries are structured so Phase 2/3 recommendation and search services can query `reading_progress`, `reviews`, `personal_libraries`, `ebook_tags`, and `categories` cleanly without schema refactoring, enabling:
- Collaborative filtering and content-based similarity recommendations
- Natural-language / voice query parsing layered atop `ebooks` + `categories` + `tags`
