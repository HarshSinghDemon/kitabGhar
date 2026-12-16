# 01. Project Overview — KitabGhar (Ebook Management System)

## 1. Executive Summary
**KitabGhar — Ebook Management System** is a full-stack web platform designed to address the challenges faced by individual readers, authors, publishers, educational institutions, and libraries in organizing, accessing, purchasing, circulating, and sharing books.

Derived from the primary specification in `docs/reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf` (Experiments 1–11), KitabGhar unifies two distinct yet complementary operational domains under a single, secure, role-governed web application:

1. **Digital eBook Management Platform (Storefront, Subscriptions & Reader)**
   - End-to-end eBook discovery, search, filtering, cart/wishlist, purchasing, subscriptions, DRM-aware multi-format delivery (`PDF`, `EPUB`, `MOBI`), online reading, progress synchronization, bookmarks, collaborative annotations, ratings/reviews, notifications, and accessibility features (dark mode, text-to-speech, customizable typography).
2. **Institutional Library Management System (Physical Circulation)**
   - Multi-institution and multi-branch physical inventory management (Study Books, Journals, Magazines, Reference materials), student and faculty member records, borrowing quotas, physical issue/return/renewal lifecycles, due-date tracking, overdue fine calculation, librarian billing, and circulation reporting.

## 2. Problem Statement (Experiment 1 Alignment)
While digital reading has grown rapidly due to portability and cost-effectiveness, managing expanding collections poses significant operational challenges:
- Individual users struggle with fragmented libraries, lack of cross-device reading sync, and limited accessibility tools.
- Authors and publishers need streamlined upload, bulk import, metadata tagging, and monetization workflows.
- Educational institutions and physical libraries require structured branch-level inventory tracking, member quotas, overdue fine calculations, and bill generation alongside digital access.

## 3. Target User Classes (Experiment 2 & Experiment 4 Alignment)
| User Class | Primary System | Core Capabilities |
| :--- | :--- | :--- |
| **Guest / Visitor** | Digital Storefront | Browse catalog, view metadata and ratings, search books (cannot purchase or read full protected books). |
| **Customer / Reader** | Digital Storefront & Reader | Register/login, manage profile, cart, wishlist, purchase/subscribe, read online, bookmark, annotate, review, share. |
| **Author / Publisher** | Digital Publishing Portal | Upload eBooks (`PDF`, `EPUB`, `MOBI`), bulk import, manage metadata, view content performance. |
| **Student** | Institutional Library + Digital | Borrow physical books within quota, view due dates/fines, read authorized digital resources, view reports. |
| **Faculty** | Institutional Library + Digital | Extended borrowing quota for physical books/journals, digital access, collaborative annotations. |
| **Librarian** | Institutional Library | Manage branches, physical book copies, student/faculty records, issue/return/renew books, assess fines, create bills, view reports. |
| **Administrator** | Platform Governance | Manage users, roles, permissions, eBook moderation, analytics, audit logs, and customer support tickets. |

> **Specification Note on Experiment 2 Typo**: Page 4 of the reference PDF describes Administrators as *"Bank personnel who manage user accounts..."* (an artifact of template reuse in the academic manual). In KitabGhar, this role is accurately modeled as **Platform Administrators** responsible for user governance, catalog oversight, payments/orders, and system analytics.
