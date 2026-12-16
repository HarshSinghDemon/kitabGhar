# 4. Test Data Specification — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-04`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

> **Security Policy**: Never commit real user passwords or production API secrets in test data. Seeded development accounts in `003_*.js` and `004_*.js` use `bcryptjs` hashes generated at seed time for local testing only.

## 1. Development Test Accounts (Local Seeders `003` & `004`)
| Role | Email | Username | Purpose |
| :--- | :--- | :--- | :--- |
| `admin` | `admin@kitabghar.local` | `platform_admin` | Platform administration & Documentation Center tests |
| `customer` | `reader@kitabghar.local` | `user1` | Reader storefront, cart, checkout, Experiment 10 auth tests |
| `author` | `author@kitabghar.local` | `aarav_author` | Author Studio upload & royalty analytics tests |
| `publisher` | `publisher@kitabghar.local` | `academic_press` | Publisher portal & bulk CSV import tests |
| `librarian` | `librarian@kitabghar.local` | `head_librarian` | Institutional library circulation & billing tests |
| `institutional_admin` | `instadmin@kitabghar.local` | `inst_admin` | Branch & institution settings tests |
| `student` | `student1@kitabghar.local` | `student_arjun` | Student borrowing limit & campus pass tests |
| `faculty` | `faculty1@kitabghar.local` | `prof_mehta` | Faculty borrowing limit tests |

## 2. Book Metadata & Search Terms
- **Existing Search Matches**: `"Harry Potter"`, `"Fantasy"`, `"JavaScript"`, `"MySQL"`, `"space exploration"`.
- **Conversational NLP Prompts**: `"Find books about space exploration for kids."`, `"Find popular mystery novels under 500 rupees."`, `"free computer science books"`.
- **Zero-Match Negative Inputs**: `"RandomBook"`, `"Nonexistent"`.
- **Upload Fixture**: `server/uploads/ebooks/kitabghar-sample-edition.pdf` (valid single-page PDF fixture) and 12 SVG covers (`client/public/covers/*.svg`).

## 3. Payment & Invalid Edge-Case Inputs
- **Valid Coupon Codes**: `KITAB10` (10% discount), `READER20` (20% discount).
- **Development Payment Adapter**: `provider: "mock_dev"`, `simulateFailure: false` (verifies `completed`), `simulateFailure: true` (verifies `failed`).
- **Invalid Payloads Tested**: Empty login `{ usernameOrEmail: "", password: "" }`, out-of-range progress `{ progressPercent: 150 }`, invalid share permission `{ permission: "invalid_perm" }`, non-numeric member ID `{ libraryMemberId: "abc" }`.
