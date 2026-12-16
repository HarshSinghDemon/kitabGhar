# 08. Development Roadmap — KitabGhar

## Phase 1: Project Setup & Architecture (Current — Completed Foundation)
- Enforce strict JavaScript-only governance (`AGENTS.md`) and verification script (`scripts/verify-no-ts.js`).
- Scaffold full-stack repository (`client/`, `server/`, `docs/`, `scripts/`, Docker Compose, `.env.example`).
- Build Express API core: security middleware, Joi validation pipeline, JWT + RBAC foundation, centralized error handling, and live `GET /api/v1/health`.
- Author 5 normalized Sequelize ESM migrations (35 tables) and 2 baseline seeders covering both Digital Storefront and Institutional Library workflows.
- Build React + Vite + Tailwind CSS shell with Dark Mode (`ThemeContext`), routing, and live backend/MySQL health dashboard.
- Produce initial SRS mapping, gap analysis, diagrams, RTM, testing, SCM, and risk documentation.

## Phase 2: Complete Website & Core Features
- **IAM & Auth**: Registration, login, JWT refresh rotation, profile management, password change/reset, RBAC enforcement.
- **Digital Storefront & Publishing**: Author/Publisher eBook upload (`PDF`, `EPUB`, `MOBI`), bulk import, catalog search/filtering, cart, wishlist, checkout orders, Easypaisa/JazzCash/Card payment adapters, subscriptions, and personal digital library.
- **Online Reader & Community**: Interactive PDF/EPUB viewer, reading progress sync, bookmarks, highlights/annotations with sharing, ratings/reviews with moderation, and TTS/dyslexia font controls.
- **Institutional Library Portal**: Institution & branch management, librarian workflows, student/faculty registration, physical inventory (`StudyBooks`, `Journals`, `Magazines`), issue/return/renewal lifecycle, automated overdue fine calculation, billing, and circulation reports.
- **Admin & Support**: Admin analytics dashboard, audit logs, notifications center, and support ticket resolution.
- **Automated Testing**: Unit and integration test suites matching Experiment 10 (`vitest` / `node:test` + `supertest`).

## Phase 3: Advanced Capabilities & Production Hardening (Experiment 11)
- AI-driven & collaborative filtering recommendation engine.
- Natural-language / voice-assisted search enhancement.
- Multi-language UI/eBook translation hooks and offline PWA reading cache.
- Performance benchmarking (< 3s response SLA), load testing, UAT sign-off, and production container deployment.
