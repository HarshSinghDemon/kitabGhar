const GOOGLE_BOOKS_ENDPOINT = 'https://www.googleapis.com/books/v1/volumes';
const USER_AGENT = 'KitabGhar/1.0 (https://kitabghar.local; contact@kitabghar.local)';

function buildQuery({ q, title, author, isbn, category, year }) {
  const parts = [];
  if (q && q.trim()) parts.push(q.trim());
  if (title && title.trim()) parts.push(`intitle:${title.trim()}`);
  if (author && author.trim()) parts.push(`inauthor:${author.trim()}`);
  if (isbn && isbn.trim()) parts.push(`isbn:${isbn.trim().replace(/[^0-9Xx]/g, '')}`);
  if (category && category.trim()) parts.push(`subject:${category.trim()}`);
  const joined = parts.join('+').trim() || 'literature';
  if (year && /^\d{4}$/.test(String(year).trim())) {
    return `${joined} ${String(year).trim()}`;
  }
  return joined;
}

export async function searchGoogleBooks({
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
  const maxResults = Math.min(Math.max(1, Number(limit) || 12), 40);
  const startIndex = Math.max(0, (Math.max(1, Number(page) || 1) - 1) * maxResults);

  const params = new URLSearchParams({
    q: buildQuery({ q, title, author, isbn, category, year }),
    startIndex: String(startIndex),
    maxResults: String(maxResults),
    printType: 'books',
  });

  if (language && language.trim()) {
    params.set('langRestrict', language.trim().slice(0, 2).toLowerCase());
  }
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set('key', process.env.GOOGLE_BOOKS_API_KEY.trim());
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${GOOGLE_BOOKS_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });

    if (res.status === 429) {
      return {
        provider: 'google_books',
        total: 0,
        items: [],
        rateLimited: true,
        error: 'Google Books API rate limit reached; try again shortly.',
      };
    }
    if (!res.ok) {
      return {
        provider: 'google_books',
        total: 0,
        items: [],
        error: `Google Books returned HTTP ${res.status}`,
      };
    }

    const json = await res.json();
    const rawItems = Array.isArray(json.items) ? json.items : [];
    const filtered = year
      ? rawItems.filter((item) =>
          String(item?.volumeInfo?.publishedDate || '').includes(String(year).trim())
        )
      : rawItems;

    return {
      provider: 'google_books',
      total: Number(json.totalItems || filtered.length),
      items: filtered,
      error: null,
    };
  } catch (err) {
    return {
      provider: 'google_books',
      total: 0,
      items: [],
      error: err?.message || 'Google Books request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}
