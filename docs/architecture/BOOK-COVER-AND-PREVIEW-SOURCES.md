# Book Cover and Preview Sources — KitabGhar

- **Document ID**: `KG-COV-01`
- **Date**: `2026-12-16`

## 1. Cover Priority & Display Policy
1. **Authorized Local / Publisher Covers** (`server/uploads/covers/` served via `GET /api/v1/books/:id/cover?file=...` with `X-Content-Type-Options: nosniff` and `Cache-Control`).
2. **Google Books `volumeInfo.imageLinks`** (upgraded to HTTPS, displayed directly with attribution when external metadata is imported).
3. **Open Library Covers API** (`https://covers.openlibrary.org/b/id/<cover_i>-L.jpg` or `/b/isbn/<isbn>-L.jpg?default=false` with `User-Agent: KitabGhar/1.0`).
4. **Editorial Fallback Cover** (`BookCover.jsx` collector SVG/CSS cover when external artwork is missing or fails to load).

## 2. Preview Sources
- **Authorized Local EPUB/PDF Files**: Streamed securely via `GET /api/v1/reader/:ebookId/stream/:format` (authenticated) or `GET /api/v1/books/:id/file` (free `price === 0` or entitled books only).
- **External Provider Previews**: `previewUrl` (`Google Books` / `Open Library` / `Project Gutenberg`) opened externally when `accessStatus === 'preview_available'` without pretending KitabGhar hosts full copyrighted files.
- **OpenBookHero**: Displays authorized summary/preview metadata for the active featured book; never invents fake excerpts for `catalog_only` items.
