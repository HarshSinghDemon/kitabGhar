# 2. Problem Statement — KitabGhar (Experiment 1)

- **Document ID**: `KG-ARCH-02`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 1 (Page 1), Experiment 2 (Page 1), Experiment 4 (Pages 7–10)

---

## 1. Problem Background
In the modern digital era, electronic books (eBooks) are rapidly growing in adoption due to portability, instant delivery, searchability, and lower distribution cost compared to printed books. At the same time, universities, schools, and public libraries continue to manage substantial physical collections (study books, journals, and magazines) alongside digital learning materials.

Existing fragmented solutions suffer from concrete operational gaps:
1. **Fragmented Personal Libraries**: Readers lack unified tools to purchase, subscribe, read across formats (`PDF`, `EPUB`, `MOBI`), synchronize reading progress across devices, and manage bookmarks or collaborative notes.
2. **Publisher & Author Friction**: Independent authors and academic publishers lack simple self-service interfaces to upload multi-format editions, attach covers, import catalog metadata via CSV, and monitor sales/downloads.
3. **Accessibility Gaps**: Many basic web viewers omit dark/sepia/high-contrast reading themes, dyslexia-friendly typography, keyboard shortcuts, and Text-to-Speech (TTS) playback.
4. **Disconnected Institutional Circulation**: Academic libraries require strict inventory control (rack numbers, copy barcodes, member borrowing limits, issue/return/renewal state transitions, overdue fine calculations, and formal bills) that must remain cleanly isolated from retail eBook purchases.
5. **Security & Data Modeling Weaknesses**: Legacy academic prototypes (such as the sample `Login` table in Experiment 3 with plaintext `VARCHAR2(30)` passwords) lack hashed credentials, role-based access control (RBAC), server-side payment verification, and audit logging.

## 2. Proposed Solution
**KitabGhar** addresses these challenges by providing:
- A normalized **42-table MySQL 8+ relational database** preserving and modernizing Experiment 3 and Experiment 4 entities with salted `bcrypt` password hashes and strict foreign-key integrity.
- A modular **Node.js + Express ESM API** separating the **Digital eBook Storefront/Reader** workflow from the **Institutional Physical Library** workflow.
- A responsive **React + Vite + Tailwind CSS** editorial bookstore, distraction-free `PDF.js`/`EPUB.js` online reader, creator studios, institutional librarian console, and platform administration suite.
