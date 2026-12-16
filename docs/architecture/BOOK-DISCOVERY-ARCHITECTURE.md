# Book Discovery Architecture — KitabGhar

- **Document ID**: `KG-DISC-01`
- **Date**: `2026-12-16`
- **Technology**: Node.js, Express, Sequelize, MySQL 8.4 (JavaScript ES Modules only)

## 1. Overview
KitabGhar integrates external book metadata discovery with selective, rights-aware import into MySQL without bulk-crawling or bypassing provider rate limits.

## 2. Provider Adapters (`server/src/services/bookProviders/`)
- **Google Books (`googleBooksProvider.js`)**: Queries `https://www.googleapis.com/books/v1/volumes` supporting `q`, `intitle`, `inauthor`, `isbn`, `subject`, `langRestrict`, `startIndex` pagination (`maxResults <= 40`), `volumeInfo.imageLinks`, and `accessInfo`. Supports optional `GOOGLE_BOOKS_API_KEY`.
- **Open Library (`openLibraryProvider.js`)**: Queries `https://openlibrary.org/search.json` using batch field selection, identifying `User-Agent`, `cover_i`, ISBNs, edition counts, and record URLs.
- **Gutendex / Project Gutenberg (`gutendexProvider.js`)**: Queries `https://gutendex.com/books/` with pagination, language/topic filters, copyright flags, and format links.

## 3. Normalization, Deduplication & Batch Queue
- **Normalization (`bookNormalizationService.js`)**: Maps all provider responses into a unified schema (`title`, `subtitle`, `authors`, `publisher`, `isbn10`, `isbn13`, `publicationYear`, `language`, `subjects`, `coverUrl`, `previewUrl`, `sourceUrl`, `accessStatus`, `rightsStatus`, `licenseInfo`).
- **Deduplication**: Matches ISBN-13, ISBN-10, `(provider, providerId)`, and normalized `(title, primaryAuthor)` before inserting into `ebooks`.
- **Batch Queue (`bookImportService.js`)**: Tracks background import jobs in `book_import_batches` (`queued`, `processing`, `completed`, `partial_failure`, `failed`), recording `processed_items`, `imported_items`, `skipped_duplicates`, `failed_items`, and supporting retries.

## 4. Live Catalog & Import Metrics Observed
- **Total Published/Cataloged Books in MySQL**: `38` (`local`: `27`, `open_library`: `11`)
- **Initial Batch Discovery Test Run**: `11` discovered and imported from Open Library (`0` skipped duplicates, `0` failed); Google Books (`0` unauthenticated quota/results in test run) and Gutendex live search remain available on-demand in `/admin?tab=discovery`.
- **Books with Cover URLs**: `37` (`withoutCovers`: `1`)
