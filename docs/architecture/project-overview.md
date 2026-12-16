# 1. Project Overview — KitabGhar (Ebook Management System)

- **Document ID**: `KG-ARCH-01`
- **Version**: `2.0` (Phase 4 Finalized)
- **Date**: `2026-12-16`
- **Reference**: `docs/reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf` (Experiments 1–11)
- **Source of Truth**: `client/`, `server/`

---

## 1. Purpose
**KitabGhar — Ebook Management System** is a full-stack, JavaScript-only web platform built to solve the organizational, distribution, accessibility, and circulation challenges faced by individual readers, independent authors, publishing houses, and educational institutions.

Derived directly from Experiments 1–11 of the reference manual, KitabGhar integrates two cleanly separated domains over a shared authentication, audit, and operations core:
1. **Digital eBook Management Platform**: Public editorial storefront, multi-format (`PDF`, `EPUB`, `MOBI`) publishing and bulk CSV import, full-text and conversational search, shopping cart, wishlist, order checkout, subscriptions, online PDF.js/EPUB.js reader with progress sync, bookmarks, annotations, Text-to-Speech, and secure sharing.
2. **Institutional Library Management System**: Multi-institution and multi-branch physical book circulation (`study_book`, `journal`, `magazine`, `reference`), student and faculty member records, borrowing quotas, transactional issue/return/renewal lifecycles, overdue fine calculation, and bill generation.

## 2. Target Users
| Role Slug | Display Name | Primary Workspace | Access Scope |
| :--- | :--- | :--- | :--- |
| `guest` | Guest / Visitor | Public Storefront | Browse published catalog, search, view book/author/publisher profiles. |
| `customer` | Customer / Reader | `/dashboard/*`, `/reader/:ebookId` | Cart, wishlist, orders, subscriptions, personal library, reader, reviews, support tickets. |
| `author` | Author | `/author-dashboard` | Create/edit owned eBooks, upload PDF/EPUB/MOBI/covers, CSV import, royalty analytics. |
| `publisher` | Publisher | `/publisher-dashboard` | Manage imprint catalog, roster authors, sales reports, earnings. |
| `student` | Student | `/dashboard/campus-library` | View institutional borrowing pass, issued copies, due dates, fines, and digital access. |
| `faculty` | Faculty | `/dashboard/campus-library` | Extended physical borrowing limit (`defaultFacultyLimit: 10`), digital access, annotations. |
| `educator` | Educator | `/dashboard/*` | Digital reading, annotations, shared discussions, course support. |
| `librarian` | Librarian | `/library-ops` | Institution-scoped physical inventory, member management, issue/return/renew, fines, bills, reports. |
| `institutional_admin` | Institutional Administrator | `/library-ops`, `/admin` | Manage institution branches, librarians, circulation settings, and institutional oversight. |
| `admin` | Platform Administrator | `/admin`, `/library-ops` | Full system governance, RBAC roles/permissions, moderation, analytics, audit logs, documentation center. |

## 3. Repository Structure
- `client/`: React 18 + Vite 7 + Tailwind CSS v3 frontend (`.jsx` / `.js` only).
- `server/`: Node.js ESM + Express 4 + Sequelize 6 + Umzug 3 backend API (`.js` only).
- `docs/`: Software engineering documentation, PlantUML/SVG diagrams, testing, SCM, and risk registers.
- `scripts/`: Governance and asset utilities (`verify-no-ts.js`, `generate-seed-assets.js`).
