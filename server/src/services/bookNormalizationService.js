const LANGUAGE_MAP = {
  en: 'English',
  eng: 'English',
  hi: 'Hindi',
  hin: 'Hindi',
  fr: 'French',
  fre: 'French',
  de: 'German',
  ger: 'German',
  es: 'Spanish',
  spa: 'Spanish',
};

export function normalizeLanguage(code) {
  const clean = String(code || 'en').trim().toLowerCase();
  return LANGUAGE_MAP[clean] || (clean.length <= 3 ? clean.toUpperCase() : clean);
}

export function extractYear(dateStr) {
  const match = String(dateStr || '').match(/(\d{4})/);
  if (!match) return null;
  const yr = Number(match[1]);
  return yr >= 1400 && yr <= 2100 ? yr : null;
}

export function normalizeTextKey(val = '') {
  return String(val)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeGoogleBook(raw) {
  const info = raw?.volumeInfo || {};
  const access = raw?.accessInfo || {};
  const identifiers = Array.isArray(info.industryIdentifiers) ? info.industryIdentifiers : [];
  const isbn13 = identifiers.find((x) => x.type === 'ISBN_13')?.identifier || null;
  const isbn10 = identifiers.find((x) => x.type === 'ISBN_10')?.identifier || null;

  const images = info.imageLinks || {};
  const rawCover =
    images.extraLarge ||
    images.large ||
    images.medium ||
    images.thumbnail ||
    images.smallThumbnail ||
    null;
  const coverUrl = rawCover ? rawCover.replace(/^http:\/\//i, 'https://') : null;

  const viewability = String(access.viewability || 'NO_PAGES');
  const hasPreview = ['PARTIAL', 'ALL_PAGES'].includes(viewability) && Boolean(info.previewLink);

  return {
    provider: 'google_books',
    providerId: String(raw.id),
    title: info.title || 'Untitled Book',
    subtitle: info.subtitle || null,
    authors: Array.isArray(info.authors) && info.authors.length > 0 ? info.authors : ['Unknown Author'],
    publisher: info.publisher || 'Google Books Partner',
    description: info.description || null,
    isbn10,
    isbn13,
    publicationDate: info.publishedDate || null,
    publicationYear: extractYear(info.publishedDate),
    language: normalizeLanguage(info.language),
    subjects: Array.isArray(info.categories) ? info.categories : [],
    categories: Array.isArray(info.categories) ? info.categories : ['Literature & Fiction'],
    edition: info.contentVersion || null,
    pageCount: Number(info.pageCount) > 0 ? Number(info.pageCount) : null,
    coverUrl,
    previewUrl: info.previewLink || access.webReaderLink || null,
    sourceUrl: info.infoLink || info.canonicalVolumeLink || null,
    accessStatus: hasPreview ? 'preview_available' : 'catalog_only',
    rightsStatus: access.publicDomain
      ? 'public_domain_verify_region'
      : hasPreview
        ? 'provider_preview_only'
        : 'metadata_only',
    licenseInfo: `Google Books (${viewability.toLowerCase()})`,
    downloadableFormats: [],
    rawAccessInfo: access,
  };
}

export function normalizeOpenLibraryBook(doc) {
  const isbns = Array.isArray(doc?.isbn) ? doc.isbn : [];
  const isbn13 = isbns.find((x) => String(x).replace(/[^0-9]/g, '').length === 13) || null;
  const isbn10 = isbns.find((x) => String(x).replace(/[^0-9Xx]/g, '').length === 10) || null;
  const coverId = doc?.cover_i || null;
  const coverUrl = coverId
    ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
    : isbn13
      ? `https://covers.openlibrary.org/b/isbn/${isbn13}-L.jpg?default=false`
      : null;

  const key = String(doc?.key || '');
  const olAccess = String(doc?.ebook_access || 'no_ebook');

  return {
    provider: 'open_library',
    providerId: key.replace(/^\/works\//, '') || String(doc?.title || 'ol'),
    title: doc?.title || 'Untitled Book',
    subtitle: doc?.subtitle || null,
    authors: Array.isArray(doc?.author_name) && doc.author_name.length > 0 ? doc.author_name : ['Unknown Author'],
    publisher: Array.isArray(doc?.publisher) && doc.publisher[0] ? doc.publisher[0] : 'Open Library',
    description: null,
    isbn10,
    isbn13,
    publicationDate: doc?.first_publish_year ? String(doc.first_publish_year) : null,
    publicationYear: doc?.first_publish_year ? Number(doc.first_publish_year) : null,
    language: normalizeLanguage(Array.isArray(doc?.language) ? doc.language[0] : 'eng'),
    subjects: Array.isArray(doc?.subject) ? doc.subject.slice(0, 8) : [],
    categories: Array.isArray(doc?.subject) ? doc.subject.slice(0, 3) : ['Literature & Fiction'],
    edition: doc?.edition_count ? `${doc.edition_count} editions` : null,
    pageCount: null,
    coverUrl,
    previewUrl: key ? `https://openlibrary.org${key}` : null,
    sourceUrl: key ? `https://openlibrary.org${key}` : 'https://openlibrary.org',
    accessStatus: olAccess === 'public' ? 'preview_available' : 'catalog_only',
    rightsStatus: olAccess === 'public' ? 'open_library_borrow_or_public' : 'metadata_only',
    licenseInfo: `Open Library (${olAccess})`,
    downloadableFormats: [],
    rawAccessInfo: { ebook_access: olAccess, cover_i: coverId },
  };
}

export function normalizeGutendexBook(raw) {
  const formats = raw?.formats || {};
  const coverUrl = formats['image/jpeg'] || null;
  const epubUrl = formats['application/epub+zip'] || null;
  const textUrl = formats['text/plain; charset=utf-8'] || formats['text/plain'] || null;
  const htmlUrl = formats['text/html'] || null;

  const authors = Array.isArray(raw?.authors) && raw.authors.length > 0
    ? raw.authors.map((a) => a.name).filter(Boolean)
    : ['Unknown Author'];

  const isCopyrighted = raw?.copyright === true;
  const rightsStatus = isCopyrighted
    ? 'copyrighted_restricted'
    : 'us_public_domain_verify_region';

  return {
    provider: 'gutendex',
    providerId: String(raw.id),
    title: raw.title || 'Untitled Book',
    subtitle: null,
    authors,
    publisher: 'Project Gutenberg',
    description: Array.isArray(raw?.summaries) && raw.summaries[0] ? raw.summaries[0] : null,
    isbn10: null,
    isbn13: null,
    publicationDate: null,
    publicationYear: null,
    language: normalizeLanguage(Array.isArray(raw?.languages) ? raw.languages[0] : 'en'),
    subjects: Array.isArray(raw?.subjects) ? raw.subjects.slice(0, 8) : [],
    categories: Array.isArray(raw?.bookshelves) && raw.bookshelves.length > 0
      ? raw.bookshelves.slice(0, 3)
      : ['Classic Literature'],
    edition: 'Project Gutenberg Digital Text',
    pageCount: null,
    coverUrl,
    previewUrl: htmlUrl || `https://www.gutenberg.org/ebooks/${raw.id}`,
    sourceUrl: `https://www.gutenberg.org/ebooks/${raw.id}`,
    accessStatus: isCopyrighted ? 'catalog_only' : 'free_authorized',
    rightsStatus,
    licenseInfo: isCopyrighted
      ? 'Copyrighted — Metadata & reference link only'
      : 'US Public Domain (Project Gutenberg; verify regional clearance outside US, including India)',
    downloadableFormats: isCopyrighted ? [] : epubUrl ? ['epub'] : textUrl ? ['txt'] : [],
    rawAccessInfo: {
      copyright: raw?.copyright,
      downloadCount: raw?.download_count || 0,
      epubUrl,
      textUrl,
      htmlUrl,
    },
  };
}

export function buildDedupeKeys(normalized) {
  const keys = [];
  if (normalized.isbn13) keys.push(`isbn13:${normalized.isbn13.replace(/[^0-9]/g, '')}`);
  if (normalized.isbn10) keys.push(`isbn10:${normalized.isbn10.replace(/[^0-9Xx]/g, '').toUpperCase()}`);
  if (normalized.provider && normalized.providerId) {
    keys.push(`prov:${normalized.provider}:${normalized.providerId}`);
  }
  const titleKey = normalizeTextKey(normalized.title);
  const authorKey = normalizeTextKey(normalized.authors?.[0] || '');
  if (titleKey) keys.push(`ta:${titleKey}|${authorKey}`);
  return keys;
}

export function deduplicateNormalizedBooks(items) {
  const seen = new Set();
  const unique = [];
  for (const item of items) {
    const keys = buildDedupeKeys(item);
    const hit = keys.some((k) => seen.has(k));
    if (hit) continue;
    keys.forEach((k) => seen.add(k));
    unique.push(item);
  }
  return unique;
}
