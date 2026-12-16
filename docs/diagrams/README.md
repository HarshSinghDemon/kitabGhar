# KitabGhar CASE Tool Design Diagrams (Experiments 3, 4 & 9)

- **Selected CASE Tool**: **PlantUML** (text-based version-controllable UML & ER modeling) + **diagrams.net (`.drawio`)** editable XML sources.
- **Source Directory**: `docs/diagrams/source/` (`.puml` and `.drawio` files)
- **Rendered Output Directory**: `docs/diagrams/rendered/` (`.svg` files)

---

## 1. Diagram Catalog

| Diagram | Experiment Ref | PlantUML Source | Rendered SVG |
| :--- | :--- | :--- | :--- |
| Context Level Diagram | Exp 3 (Page 6) | `source/context-level-diagram.puml` | `rendered/context-level-diagram.svg` |
| Unified Use Case Diagram | Exp 4 & 9 | `source/use-case-diagram.puml` | `rendered/use-case-diagram.svg` |
| Comprehensive Class Diagram | Exp 4 & 9 | `source/class-diagram.puml` | `rendered/class-diagram.svg` |
| Customer Activity Diagram | Exp 4 (Page 9) | `source/customer-activity-diagram.puml` | `rendered/customer-activity-diagram.svg` |
| Administrator Activity Diagram | Exp 4 (Page 10) | `source/admin-activity-diagram.puml` | `rendered/admin-activity-diagram.svg` |
| Entity-Relationship Diagram | Exp 9 & MySQL | `source/er-diagram.puml` | `rendered/er-diagram.svg` |
| Seq 1: User Login | Exp 9 | `source/seq-user-login.puml` | `rendered/seq-user-login.svg` |
| Seq 2: eBook Search | Exp 9 | `source/seq-ebook-search.puml` | `rendered/seq-ebook-search.svg` |
| Seq 3: eBook Upload | Exp 9 | `source/seq-ebook-upload.puml` | `rendered/seq-ebook-upload.svg` |
| Seq 4: Book Purchase | Exp 9 | `source/seq-book-purchase.puml` | `rendered/seq-book-purchase.svg` |
| Seq 5: Online Reading | Exp 9 | `source/seq-online-reading.puml` | `rendered/seq-online-reading.svg` |
| Seq 6: Physical Book Issuing | Exp 4 & 9 | `source/seq-physical-issue.puml` | `rendered/seq-physical-issue.svg` |
| Seq 7: Physical Book Returning | Exp 4 & 9 | `source/seq-physical-return.puml` | `rendered/seq-physical-return.svg` |

---

## 2. How Diagrams Were Created & How to Regenerate Them
1. All UML and ER models were authored directly from the implemented Sequelize models (`server/src/models/*.js`), Express routes (`server/src/routes/*.js`), and React pages (`client/src/pages/`) in valid PlantUML `.puml` syntax (`docs/diagrams/source/*.puml`), alongside editable `.drawio` XML files (`context-level-diagram.drawio`, `er-diagram.drawio`).
2. Because Java/Graphviz (`java`, `plantuml`, `dot`) is not installed locally in the build host and external Kroki rendering endpoints timed out, all 12 `.svg` diagrams under `docs/diagrams/rendered/` were generated deterministically from the `.puml` sources via our Node.js renderer:
   ```bash
   node scripts/render-diagrams.js
   ```
3. In environments where PlantUML CLI + Java + Graphviz are installed, you can also re-render directly with:
   ```bash
   plantuml -tsvg docs/diagrams/source/*.puml -o ../rendered
   ```
