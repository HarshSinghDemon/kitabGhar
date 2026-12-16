# 13. User Roles and Permissions — KitabGhar

- **Document ID**: `KG-ARCH-13`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Source of Truth**: `server/src/seeders/001_seed_roles_permissions.js`, `003_seed_phase2_roles_and_catalog.js`, `server/src/middleware/authorize.js`

---

## 1. Roles Overview
| Role Slug | Role Name | Seeded In | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| *(unauthenticated)* | **Guest** | Public | Browse published catalog, search, view book/author/publisher profiles, submit contact/newsletter forms. |
| `customer` | **Customer / Reader** | `001` | Wishlist, cart, purchase, subscribe, read online, sync progress, bookmark/annotate, share, review, open support tickets. |
| `author` | **Author** | `001` | Create/edit owned eBooks, upload files & covers, bulk CSV import, view royalty/sales analytics. |
| `publisher` | **Publisher** | `001` | Manage imprint catalog, linked authors, upload files, view publisher revenue reports. |
| `student` | **Student** | `001` | View own institutional library pass/loans (`/library/my-record`), plus digital reading & storefront access. |
| `faculty` | **Faculty** | `001` | Institutional borrowing pass (higher `max_book_limit`), digital reading & collaborative annotations. |
| `educator` | **Educator** | `003` | Curated digital reading, collaborative sharing, and support access. |
| `librarian` | **Librarian** | `001` | Institution-scoped management of branches, physical books/copies, members, issue/return/renew, fines, bills, and reports. |
| `institutional_admin` | **Institutional Administrator** | `003` | Institution settings, branches, librarians, library circulation oversight, and scoped admin views. |
| `admin` | **Platform Administrator** | `001` | Full platform governance: users, roles/permissions, all catalogs, orders, payments/refunds, review moderation, support queue, audit logs, system settings, and Documentation Center. |

## 2. Seeded Permission Keys (`permissions` Table)
`ebook.browse`, `ebook.upload`, `ebook.publish`, `ebook.read`, `order.create`, `subscription.manage`, `review.create`, `review.moderate`, `author.analytics.view`, `publisher.analytics.view`, `institution.manage`, `library.catalog.manage`, `library.member.manage`, `library.circulation.manage`, `library.reports.view`, `admin.dashboard.view`, `admin.users.manage`, `support.tickets.manage`.

## 3. Enforcement Architecture
1. **Route Guarding (`server/src/middleware/authenticate.js` & `authorize.js`)**: Every protected route executes `authenticate` (verifies Bearer JWT or HTTP-only cookie) followed by `authorizeRoles(...)` or ownership checks (`assertBookManagementPermission`, `getActorInstitutionContext`).
2. **Frontend Route Guards (`client/src/components/ProtectedRoute.jsx`)**: Redirects unauthenticated users to `/login` and renders `Access Denied` when a user's `role` is not permitted for `/author-dashboard`, `/publisher-dashboard`, `/library-ops`, or `/admin`.
