# 5. Defect Report Log — KitabGhar (Experiment 7)

- **Document ID**: `KG-TST-05`
- **Version**: `2.0`
- **Date**: `2026-12-16`

---

> Only genuine defects observed during build and automated verification are recorded below.

| Defect ID | Description | Steps to Reproduce | Severity | Priority | Assigned Role | Current Status |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `DEF-001` | Incorrect relative import path (`../components/...` instead of `../../components/...`) in `HomePage.jsx` caused Vite build failure during Phase 2. | Run `npm run build` in `client/` after moving `HomePage.jsx` to `pages/public/`. | High | High | Frontend Engineer | **Resolved** (fixed in Phase 2) |
| `DEF-002` | `LibraryDashboardPage.jsx` imported/called `libraryService.createMember`, whereas `libraryService.js` exports `createLibraryMember`. | Run `npm run build` in `client/`; Rollup emitted missing export warning on line 384. | High | High | Frontend Engineer | **Resolved** (fixed in Phase 3) |
| `DEF-003` | `scripts/render-diagrams.js` initially duplicated `System` node in `context-level-diagram.svg`. | Run `node scripts/render-diagrams.js` and inspect `context-level-diagram.svg`. | Medium | Medium | Documentation Engineer | **Resolved** (dedicated `renderContextDiagram()` added in Phase 4) |
| `DEF-004` | `seq-ebook-search.puml` was omitted on initial Phase 4 diagram batch. | List `docs/diagrams/source/*.puml`. | Medium | Medium | Documentation Engineer | **Resolved** (created & rendered in Phase 4) |
| `DEF-005` | Live MySQL integration & migration tests blocked in current host environment (`ECONNREFUSED 127.0.0.1:3306`; no MySQL/Docker installed). | Run `node server/src/scripts/checkDb.js` or `npm test` in `server/`. | High | High | DevOps / Environment Owner | **Open (Environment Blocker)** |
