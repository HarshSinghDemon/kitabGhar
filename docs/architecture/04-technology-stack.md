# 04. Technology Stack — KitabGhar

## 1. Non-Negotiable Technology Policy
All code in KitabGhar is written **exclusively in JavaScript (`.js` and `.jsx`)**. TypeScript, TSX, `.ts`, `.tsx`, `.mts`, `.cts`, `.d.ts`, `tsconfig.json`, and `@types/*` packages are strictly prohibited across the entire codebase.

## 2. Frontend Stack (`client/`)
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| UI Library | React (`^18.3.1`) | Component-driven UI using `.jsx` modules |
| Build Tool | Vite (`^6.0.7`) | Fast HMR dev server and optimized production bundling |
| Styling | Tailwind CSS (`^3.4.17`) | Utility-first responsive design with class-based Dark Mode |
| Routing | React Router (`^7.1.1`) | Declarative client-side navigation |
| HTTP Client | Axios (`^1.7.9`) | Centralized API client with interceptors |
| Icons | Lucide React (`^0.469.0`) | Accessible SVG icon library |

## 3. Backend Stack (`server/`)
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Runtime | Node.js (v24+ LTS, ESM) | Server-side JavaScript execution (`"type": "module"`) |
| Web Framework | Express (`^4.21.2`) | REST API routing and middleware pipeline |
| ORM | Sequelize (`^6.37.5`) | Relational model mapping, associations, and transactions |
| DB Driver | mysql2 (`^3.11.5`) | Native MySQL protocol driver with connection pooling |
| Migrations & Seeds | Umzug (`^3.8.2`) | Pure ESM `.js` migration and seeder runner |
| Validation | Joi (`^17.13.3`) | Request `body`, `query`, and `params` schema validation |
| Security | Helmet (`^8.0.0`), CORS, `express-rate-limit`, `bcryptjs`, `jsonwebtoken` | HTTP hardening, rate limiting, password hashing, JWT auth |
| Config & Logging | `dotenv`, `morgan`, `compression` | Environment loading, request logging, gzip compression |

## 4. Database & Infrastructure
- **Database**: MySQL 8.4 (`utf8mb4` / `utf8mb4_unicode_ci`, InnoDB engine)
- **Containerization**: Docker Compose (`mysql:8.4` + optional `phpmyadmin:5.2` tools profile)
- **Version Control**: Git (`.gitignore` configured for secrets, dependencies, build outputs, and uploads)
