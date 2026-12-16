const OPEN_LIBRARY_SEARCH = 'https://openlibrary.org/search.json';
const USER_AGENT = 'KitabGhar/1.0 (https://kitabghar.local; contact@kitabghar.local)';

export async function searchOpenLibrary({
  q = '',
  title = '',
  author = '',
  isbn = '',
  category = '',
  language = '',
  year = '',
  page = 1,
  limit = 12,
} = {}) {
  const safeLimit = Math.min(Math.max(1, Number(limit) || 12), 40);
  const safePage = Math.max(1, Number(page) || 1);

  const params = new URLSearchParams({
    page: String(safePage),
    limit: String(safeLimit),
    fields:
      'key,title,subtitle,author_name,publisher,first_publish_year,isbn,language,subject,cover_i,edition_count,ebook_access',
  });

  if (q && q.trim()) params.set('q', q.trim());
  if (title && title.trim()) params.set('title', title.trim());
  if (author && author.trim()) params.set('author', author.trim());
  if (isbn && isbn.trim()) params.set('isbn', isbn.trim().replace(/[^0-9Xx]/g, ''));
  if (category && category.trim()) params.set('subject', category.trim());
  if (language && language.trim()) params.set('language', language.trim().toLowerCase());
  if (year && /^\d{4}$/.test(String(year).trim())) {
    params.set('first_publish_year', String(year).trim());
  }

  if (!params.has('q') && !params.has('title') && !params.has('author') && !params.has('isbn') && !params.has('subject')) {
    params.set('q', 'classic literature');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${OPEN_LIBRARY_SEARCH}?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
    });

    if (res.status === 429) {
      return {
        provider: 'open_library',
        total: 0,
        items: [],
        rateLimited: true,
        error: 'Open Library rate limit reached; try again shortly.',
      };
    }
    if (!res.ok) {
      return {
        provider: 'open_library',
        total: 0,
        items: [],
        error: `Open Library returned HTTP ${res.status}`,
      };
    }

    const json = await res.json();
    const docs = Array.isArray(json.docs) ? json.docs : [];

    return {
      provider: 'open_library',
      total: Number(json.numFound || docs.length),
      items: docs,
      error: null,
    };
  } catch (err) {
    return {
      provider: 'open_library',
      total: 0,
      items: [],
      error: err?.message || 'Open Library request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}
