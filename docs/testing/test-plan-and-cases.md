# Testing Strategy & Initial Test Cases (Experiments 7 & 10)

## 1. Test Plan Overview (Experiment 7 Deliverables Alignment)
KitabGhar adopts all 10 testing artifacts defined in Experiment 7:
1. **Test Plan** (this document)
2. **Test Cases** (Section 2 below, mapped from Experiment 10 + Phase 1 checks)
3. **Test Scenarios** (Auth/RBAC, Search, Upload/Catalog, Checkout, Institutional Circulation)
4. **Test Data** (Seeded roles/categories/plans + Phase 2 fixture generators)
5. **Defect Report Template** (Severity, Priority, Reproduction Steps, Status)
6. **Test Execution Report** (Captured per phase gate)
7. **Traceability Matrix** (`docs/architecture/07-requirement-traceability-matrix.md`)
8. **Performance Test Plan** (Validate Exp 2 `< 3 seconds` response SLA)
9. **User Acceptance Test (UAT) Checklist** (Customer, Author, Librarian, Admin workflows)
10. **Test Summary Report** (Release sign-off summary)

## 2. Phase 1 & Experiment 10 Test Cases

### Phase 1 Infrastructure Verification Cases
| Test Case ID | Objective | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| `TC-SYS-HEALTH-01` | Verify `GET /api/v1/health` returns service & DB telemetry | `200 OK` (`ok`) when MySQL connected; `503` (`degraded`) when MySQL offline | Implemented (Phase 1) |
| `TC-SYS-JS-01` | Verify zero TypeScript artifacts across repo (`scripts/verify-no-ts.js`) | Exit code `0`; zero `.ts`, `.tsx`, `.mts`, `.cts`, `.d.ts`, `tsconfig.json`, `@types/*` | Implemented (Phase 1) |

### Experiment 10 — Unit Test Cases (Scheduled for Phase 2 Execution)
| Test Case ID | Module | Input | Expected Result |
| :--- | :--- | :--- | :--- |
| `TC-UNIT-AUTH-01` | User Authentication | Valid username & password | Authenticated user context & JWT issued; redirect to dashboard |
| `TC-UNIT-AUTH-02` | User Authentication | Valid username, incorrect password | HTTP `401`, error message `"Invalid credentials"` |
| `TC-UNIT-AUTH-03` | User Authentication | Empty username/password fields | HTTP `400` from `validateRequest`, field validation error |
| `TC-UNIT-SEARCH-01` | Search E-Books | Search term `"Harry Potter"` | Matching books containing `"Harry Potter"` returned |
| `TC-UNIT-SEARCH-02` | Search E-Books | Search term `"RandomBook"` | Empty result set with `"No results found"` state |

### Experiment 10 — Integration Test Cases (Scheduled for Phase 2 Execution)
| Test Case ID | Scenario | Expected Result |
| :--- | :--- | :--- |
| `TC-INT-RBAC-01` | Admin Role Access | Admin user passes `authorizeRoles('admin')` and accesses `/admin` |
| `TC-INT-RBAC-02` | Restrict Regular User from Admin Panel | Customer user receives HTTP `403` `"Access Denied"` |
| `TC-INT-SEARCH-01` | Search Retrieves Correct Database Entries (`Fantasy`) | Results match seeded/persisted MySQL `ebooks` + `categories` |
| `TC-INT-SEARCH-02` | Search No Match (`Nonexistent`) | Clean empty list, `"No results found"` |
| `TC-INT-UPLOAD-01` | Admin/Author Uploads `"Test Book"` -> Visible in Catalog | Book persisted to `ebooks` & `ebook_files` and searchable in catalog |
