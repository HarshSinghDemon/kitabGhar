# 9. User Acceptance Test (UAT) Report — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-09`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Overall UAT Status**: **Not Run (Pending Live MySQL & Stakeholder Walkthrough in Phase 5)**

---

## 1. UAT Scenarios Prepared for Stakeholder Sign-Off
| UAT ID | Role | Scenario | Expected Outcome | Actual Outcome | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `UAT-01` | Guest / Customer | Browse homepage, search `"Harry Potter"`, view details, register, and login | Catalog renders covers/metadata; account created and logged in | Code implemented; DB walkthrough pending | **Not Run** |
| `UAT-02` | Customer | Add eBook to cart, apply `KITAB10`, verify via dev payment adapter, view invoice | Order marked `paid`; book unlocked in `My Library` | Code implemented; DB walkthrough pending | **Not Run** |
| `UAT-03` | Customer | Open `BookReaderPage` (`PDF`/`EPUB`), switch to Sepia/Dark, test TTS, add bookmark & note | Reader renders pages, saves preferences, syncs progress | Code implemented; browser UAT pending | **Not Run** |
| `UAT-04` | Author / Publisher | Create eBook, upload PDF/EPUB + cover, run CSV bulk import, publish book | Book visible in public `/explore` catalog | Code implemented; DB walkthrough pending | **Not Run** |
| `UAT-05` | Librarian | Issue physical study book to student, renew once, return late, verify fine & bill | Inventory counts & overdue fine calculated accurately | Fine/renewal math unit-tested; DB UAT pending | **Not Run** |
| `UAT-06` | Administrator | Inspect analytics charts, moderate review, resolve support ticket, open Documentation Center | Real DB metrics & docs displayed; unauthorized users blocked | RBAC `403` verified; DB UAT pending | **Not Run** |

## 2. Stakeholder Sign-Off
- **Project Sponsor / Reviewer**: ______________________ **Status**: *Pending Phase 5 Live UAT Execution*
- **QA Lead**: ______________________ **Date**: *Pending*
