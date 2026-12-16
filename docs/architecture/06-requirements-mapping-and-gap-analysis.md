# 06. Requirements Mapping (Experiments 1–11) & Specification Gap Analysis

## 1. Mapping of Reference Manual Experiments (1–11) to KitabGhar Modules

| Experiment | Manual Objective | Key Content in PDF | Target KitabGhar Module(s) |
| :--- | :--- | :--- | :--- |
| **Exp 1** | Problem Analysis & Project Planning | Problem statement, scope for individuals/institutions/publishers/libraries, scalable cloud/DB infrastructure | `docs/architecture/01-project-overview.md`, `02-project-scope.md`, `docker-compose.yml` |
| **Exp 2** | Software Requirement Specification (SRS) | 6 core modules (User Mgmt, Upload & Org, Admin & Analytics, Collaboration & Sharing, Reading & Accessibility, Security & DRM), 13 FRs, 7 NFRs, user classes, <3s latency, SSL | IAM, Catalog, Upload (`PDF`/`EPUB`/`MOBI`), Reader/TTS, Security Middleware, Operations |
| **Exp 3** | Data Modeling | Data dictionary (`Customer`, `Login`, `Customer Detail`, `Ebooks`, `Categories`) & Context Diagram (`User`, `Book`, `Order`) | `001_create_iam_tables.js`, `002_create_catalog_tables.js`, `003_create_storefront_reader_tables.js` |
| **Exp 4** | Software Designing | Institutional Library Class Diagram (`Book` -> `Journals`/`Magazines`/`StudyBooks`, `Librarian`, `Transaction`, `MemberRecord` -> `Student`/`Faculty`, `Bill`), Use Case Diagram (`Add Branch`, `Add Student`, `Issue/Return Book`, `Add Penalty`, `View Reports`), Activity 3.1 (Borrow/Renew/Return), Activity 3.2 (Search/Select/Buy eBook) | `004_create_institutional_library_tables.js` (Institutional Library) + Digital Storefront Checkout |
| **Exp 5** | Prototype Model | Admin E-Book Store prototype screenshots (`Add Books`, `All Books`, `Orders` table with `BOOK-ORD-*`, Easypaisa/JazzCash payments) | Admin Catalog & Orders UI + `orders` / `payments` (`easypaisa`, `jazzcash` supported) |
| **Exp 6** | Software Requirement Analysis | 10 structured modules: User Mgmt, E-Book Catalog, Upload & Mgmt, Reading, Recommendation & Personalization, Ratings & Reviews, Payment & Subscription, Admin Dashboard, Notifications & Messaging, Search & Advanced Query | Full Backend Service Layer & Frontend Module Architecture |
| **Exp 7** | Testing Phase Documents | 10 testing deliverables (Test Plan, Test Cases, Scenarios, Test Data, Defect Report, Execution Report, Traceability Matrix, Performance, UAT, Test Summary) | `docs/testing/test-plan-and-cases.md`, `07-requirement-traceability-matrix.md` |
| **Exp 8** | SCM & Risk Management | 5 SCM documents & 5 Risk Management documents | `docs/scm/scm-plan.md`, `docs/risk-management/risk-management-plan.md` |
| **Exp 9** | Design Phase CASE Tool | Use Case (`Admin`, `User`, `Author`), Class (`User`, `EBook`, `Review`, `Subscription`, `Chapter`), Sequence (`Search E-Books`), ER Diagram | `docs/diagrams/system-diagrams.md` & Sequelize Models |
| **Exp 10** | Unit & Integration Testing | Unit tests (Auth login/invalid password/empty fields, Search existing/no results) & Integration tests (Admin vs User RBAC, Search DB query, Upload -> Catalog) | `docs/testing/test-plan-and-cases.md` (Phase 2 automated Vitest/Jest/Supertest suite) |
| **Exp 11** | Areas for Future Development | NLP/Voice/Personalized search, AI/Collaborative recommendations, Dark Mode/Themes/Mobile UI, External e-commerce/library/social integrations, TTS/Translation/Dyslexia fonts, Advanced engagement/revenue/content analytics | Foundation built in Phase 1 (`reading_preferences` JSON, Dark Mode `ThemeContext`, `average_rating`, `payments`, `audit_logs`); full features scheduled in Roadmap |

---

## 2. Critical Analysis: eBook Storefront Requirements vs. Older Institutional Library Diagrams

Inspecting the 22-page reference PDF reveals two distinct system paradigms embedded inside the same manual:

1. **Digital eBook Storefront & Reader Paradigm (Experiments 1, 2, 3, 5, 6, 9, 10, 11)**
   - **Focus**: Online browsing, purchasing, subscriptions, author/publisher uploads (`PDF`, `EPUB`, `MOBI`), DRM, online reading with progress sync, bookmarks/annotations, ratings/reviews, recommendations, and Easypaisa/JazzCash/online order processing (`BOOK-ORD-00992`).
   - **Actors**: `Customer`, `Author/Publisher`, `Administrator`, `Guest/Visitor`.
   - **Data Model**: `Customer`, `Login`, `Customer Detail`, `Ebooks`, `Categories`, `Order`, `Review`, `Subscription`.

2. **Older Institutional Physical Library Paradigm (Experiment 4 Diagrams, Pages 7–9)**
   - **Focus**: Campus/institutional library circulation of physical inventory (`Journals`, `Magazines`, `StudyBooks`) located on physical shelves (`rackNo`), issued to `Student` and `Faculty` members with `maxBookLimit` and `noBookIssued`, managed by a `Librarian` who handles `issueBook()`, `returnBook()`, `calculateFine()`, `createBill()`, `Add Branch`, `Add Student`, `Add Penalty`, and `Renew` state transitions.
   - **Actors**: `Librarian`, `Student`, `Faculty`.
   - **Data Model**: `Book` (+ subclasses), `Librarian`, `Transaction` (`transId`, `dateOfIssue`, `dueDate`), `MemberRecord`, `Bill`.

### Identified Differences & Resolution Strategy
| Dimension | Digital eBook Storefront | Institutional Physical Library | KitabGhar Resolution |
| :--- | :--- | :--- | :--- |
| **Asset Type** | Digital files (`PDF`, `EPUB`, `MOBI`) | Physical copies (`StudyBooks`, `Journals`, `Magazines`) with `rack_no` & `copy_code` | Separate tables: `ebooks` + `ebook_files` vs. `physical_books` + `physical_book_copies`. |
| **Acquisition Model** | Cart checkout (`orders`, `payments`) or `subscriptions` -> `personal_libraries` | Borrowing (`library_transactions` with `due_date`, `max_book_limit`, `library_renewals`) | Strictly separated services, routes, and tables; never mix `orders` with `library_transactions`. |
| **Financial Model** | Upfront product price, discounts, subscription recurring billing | Overdue/damage/loss penalties (`library_fines`, `library_bills`) | Storefront uses `orders`/`payments`; Library uses `library_fines`/`library_bills`. |
| **Staff Actors** | `Administrator`, `Author`, `Publisher` | `Librarian` scoped to `institution_id` and `branch_id` | Distinct `roles` + `librarians` profile table + RBAC permissions. |
| **Legacy Naming / Typos** | Exp 2 mentions *"Bank personnel"* for Admin; Exp 3 uses plaintext `Password VARCHAR2(30)` | Exp 4 uses `Magzines`, `retriveMember()`, `In Libary`, `Creat Book` | Corrected spelling in canonical DB/code while mapping legacy PDF terms transparently in docs. |

Both sets of requirements are **100% preserved** in KitabGhar as separate, cleanly decoupled workflows sharing a unified authentication and operations core.
