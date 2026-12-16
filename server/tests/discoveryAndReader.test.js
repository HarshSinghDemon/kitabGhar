import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deduplicateNormalizedBooks,
  normalizeGoogleBook,
  normalizeGutendexBook,
  normalizeOpenLibraryBook,
} from '../src/services/bookNormalizationService.js';
import {
  canUserReadOrDownloadBook,
  evaluateExternalRights,
} from '../src/services/bookRightsService.js';

test('Book Normalization & Deduplication handles Google Books, Open Library, and Gutendex', () => {
  const gBook = normalizeGoogleBook({
    id: 'gb-123',
    volumeInfo: {
      title: 'Clean JavaScript Architecture',
      authors: ['Dr. Aarav Mehta'],
      publishedDate: '2024-05-10',
      language: 'en',
      industryIdentifiers: [{ type: 'ISBN_13', identifier: '9780141439518' }],
      imageLinks: { thumbnail: 'http://books.google.com/thumb.jpg' },
    },
    accessInfo: { viewability: 'PARTIAL', publicDomain: false },
  });
  assert.equal(gBook.provider, 'google_books');
  assert.equal(gBook.coverUrl, 'https://books.google.com/thumb.jpg');
  assert.equal(gBook.isbn13, '9780141439518');

  const olDuplicate = normalizeOpenLibraryBook({
    key: '/works/OL1W',
    title: 'Clean JavaScript Architecture',
    author_name: ['Dr. Aarav Mehta'],
    isbn: ['9780141439518'],
    first_publish_year: 2024,
    cover_i: 99999,
  });

  const gutBook = normalizeGutendexBook({
    id: 1342,
    title: 'Pride and Prejudice',
    authors: [{ name: 'Jane Austen' }],
    languages: ['en'],
    copyright: false,
    formats: { 'application/epub+zip': 'https://www.gutenberg.org/ebooks/1342.epub3.images' },
  });

  const deduped = deduplicateNormalizedBooks([gBook, olDuplicate, gutBook]);
  assert.equal(deduped.length, 2);
});

test('Book Rights Service separates metadata from full-text access and checks Gutendex region', () => {
  const gutendexUsPd = normalizeGutendexBook({
    id: 11,
    title: "Alice's Adventures in Wonderland",
    authors: [{ name: 'Lewis Carroll' }],
    copyright: false,
    formats: { 'application/epub+zip': 'https://www.gutenberg.org/ebooks/11.epub3.images' },
  });
  const rights = evaluateExternalRights(gutendexUsPd);
  assert.equal(rights.accessStatus, 'free_authorized');
  assert.equal(rights.rightsStatus, 'us_public_domain_verify_region');
  assert.ok(rights.licenseInfo.includes('India'));

  const catalogOnlyCheck = canUserReadOrDownloadBook({
    book: { status: 'published', accessStatus: 'catalog_only', price: 0, files: [] },
    hasLibraryEntitlement: true,
    hasActiveSubscription: true,
    isAdmin: true,
  });
  assert.equal(catalogOnlyCheck.allowed, false);

  const pendingCheck = canUserReadOrDownloadBook({
    book: { status: 'published', accessStatus: 'pending_verification', price: 0, files: [{ isSample: false }] },
    hasLibraryEntitlement: false,
    hasActiveSubscription: false,
    isAdmin: false,
  });
  assert.equal(pendingCheck.allowed, false);
});
