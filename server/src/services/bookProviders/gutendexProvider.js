const GUTENDEX_ENDPOINT = 'https://gutendex.com/books/';
const USER_AGENT = 'KitabGhar/1.0 (https://kitabghar.local; contact@kitabghar.local)';

export async function searchGutendex({
  q = '',
  category = '',
  language = '',
  page = 1,
  limit = 12,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(Math.max(1, Number(limit) || 12), 32);

  const params = new URLSearchParams({ page: String(safePage) });
  if (q && q.trim()) params.set('search', q.trim());
  if (category && category.trim()) params.set('topic', category.trim());
  if (language && language.trim()) {
    params.set('languages', language.trim().slice(0, 2).toLowerCase());
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${GUTENDEX_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
    });

    if (res.status === 429) {
      return {
        provider: 'gutendex',
        total: 0,
        items: [],
        rateLimited: true,
        error: 'Gutendex rate limit reached; try again shortly.',
      };
    }
    if (!res.ok) {
      return {
        provider: 'gutendex',
        total: 0,
        items: [],
        error: `Gutendex returned HTTP ${res.status}`,
      };
    }

    const json = await res.json();
    const results = Array.isArray(json.results) ? json.results.slice(0, safeLimit) : [];

    return {
      provider: 'gutendex',
      total: Number(json.count || results.length),
      items: results,
      error: null,
    };
  } catch (err) {
    return {
      provider: 'gutendex',
      total: 0,
      items: [],
      error: err?.message || 'Gutendex request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}
