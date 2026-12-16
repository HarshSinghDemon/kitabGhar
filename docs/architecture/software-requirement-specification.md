# 5. Software Requirement Specification (SRS) — KitabGhar (Experiment 2)

- **Document ID**: `KG-ARCH-05`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 2 (`Software Requirement Specification`, Pages 1–4)

---

## 1. Introduction
### 1.1 Purpose & Scope
KitabGhar provides a unified, user-friendly web platform for organizing, discovering, purchasing, reading, and sharing digital eBooks, paired with a strictly separated institutional physical library circulation system.

### 1.2 Definitions, Acronyms, and Abbreviations
| Term | Definition |
| :--- | :--- |
| **SRS** | Software Requirements Specification |
| **SSL / TLS** | Secure Socket Layer / Transport Layer Security |
| **PK / FK** | Primary Key / Foreign Key |
| **RBAC** | Role-Based Access Control |
| **DRM** | Digital Rights Management |
| **TTS** | Text-to-Speech |
| **UAT** | User Acceptance Testing |
| **SCM** | Software Configuration Management |
| **RTM** | Requirement Traceability Matrix |

## 2. Overall Description
### 2.1 Product Perspective
KitabGhar operates as a client-server web application (`client/` React SPA communicating over REST/JSON with `server/` Express API backed by MySQL 8+ via Sequelize ORM).

### 2.2 Product Modules (Experiment 2 & 6 Alignment)
1. **User Management & RBAC** (`authRoutes.js`, `userRoutes.js`)
2. **E-Book Catalog, Upload & Organization** (`bookRoutes.js`, `uploadRoutes.js`, `categoryRoutes.js`, `authorRoutes.js`, `publisherRoutes.js`)
3. **Search, NLP & Voice Discovery** (`bookService.js`, `nlpSearchParser.js`, `VoiceSearchButton.jsx`)
4. **Commerce, Payments & Subscriptions** (`cartRoutes.js`, `wishlistRoutes.js`, `orderRoutes.js`, `paymentRoutes.js`, `subscriptionRoutes.js`)
5. **Online Reading, Accessibility & Sync** (`readerRoutes.js`, `BookReaderPage.jsx`)
6. **Collaboration & Secure Sharing** (`sharingRoutes.js`, `SharedBookPage.jsx`)
7. **Institutional Physical Library & Circulation** (`libraryRoutes.js`, `LibraryDashboardPage.jsx`)
8. **Recommendations, Notifications, Support & Admin Governance** (`recommendationRoutes.js`, `supportRoutes.js`, `adminRoutes.js`, `integrationsRoutes.js`)

### 2.3 User Classes and Characteristics
Includes Guest, Customer/Reader, Author, Publisher, Student, Faculty, Educator, Librarian, Institutional Administrator, and Platform Administrator. *(Note: Page 4 of the reference manual contains a legacy template phrase "Bank personnel" under Administrators; in KitabGhar this is corrected to Platform Administrators governing users, catalog, payments, and analytics.)*

### 2.4 Operating Environment
Web browser client (Chrome, Firefox, Edge, Safari) on Windows/Linux/macOS/mobile; Node.js ESM backend; MySQL 8+ relational database; TLS/SSL transport in production.

### 2.5 Design and Implementation Constraints
1. **JavaScript-Only Mandate (`AGENTS.md`)**: `.js` and `.jsx` exclusively; TypeScript strictly prohibited.
2. **Simultaneous Multi-User Access**: Handled via Express stateless JWT + MySQL transactions (`FOR UPDATE` row locks on library circulation and reading progress sync).
3. **Security Standards**: `bcrypt` password hashing, HTTP-only cookies, Helmet headers, CORS allowlist, rate limiting, Joi schema validation, and protected file streaming.
4. **Response Time Target (< 3 seconds)**: Supported via indexed MySQL columns, connection pooling, gzip compression, and pagination.

### 2.6 Assumptions and Dependencies
- Users have internet/network access and a modern JavaScript-enabled web browser.
- A reachable MySQL 8+ server is running for persistent database operations.
- External services (SMTP, Razorpay, Calibre MOBI converter, external AI/translation APIs) use adapter interfaces that operate gracefully in development mode until credentials are provided.

## 3. Specific Requirements
Detailed functional requirements (`FR-01`–`FR-22`) and non-functional requirements (`NFR-01`–`NFR-08`) are documented in [functional-requirements.md](./functional-requirements.md) and [non-functional-requirements.md](./non-functional-requirements.md).
