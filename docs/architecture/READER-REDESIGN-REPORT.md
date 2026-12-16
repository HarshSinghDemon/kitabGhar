# Reader Redesign Report — KitabGhar

- **Document ID**: `KG-RDR-01`
- **Date**: `2026-12-16`

## 1. Reading Ergonomics & Typography
- Configured comfortable desktop reading column widths in `client/src/pages/reader/BookReaderPage.jsx` (`narrow: 640px`, `medium: 740px` targeting ~65–75 characters per line, `wide: 900px`).
- Preserved `Literata` / `Georgia` serif, `DM Sans`, and dyslexia-friendly font toggles, plus adjustable font size (`12–32px`), line spacing (`1.2–2.2`), and Light, Dark, Sepia, and High-Contrast themes.

## 2. PDF, EPUB & MOBI Engines
- **PDF (`pdfjs-dist`)**: Added zoom controls (`−`, `+`, `Fit` width/scale) alongside page navigation, text extraction for TTS, and in-book search.
- **EPUB (`epubjs`)**: Preserved reflowable chapter navigation, TOC drawer, font/theme injection, and location tracking.
- **MOBI**: Preserves upload/storage and offers secure download fallback unless external Calibre conversion is configured.

## 3. Navigation, Sync & Accessibility
- Collapsible contextual drawers (`toc`, `search`, `bookmarks`, `annotations`, `settings`), keyboard navigation (`ArrowLeft`/`ArrowRight`), fullscreen toggle, Web Speech TTS controls, and reduced-motion preference toggle.
- Conflict-safe progress synchronization (`PUT /api/v1/reader/:ebookId/progress`) with optimistic `version` and `clientTimestamp` checks.
