import { Filter, History, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookCard from '../../components/ui/BookCard.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Select from '../../components/ui/Select.jsx';
import VoiceSearchButton from '../../components/ui/VoiceSearchButton.jsx';
import useAuth from '../../hooks/useAuth.js';
import { fetchCategories, fetchSearchHistory, searchBooks } from '../../services/bookService.js';

export function ExploreBooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState([]);
  const [books, setBooks] = useState([]);
  const [interpretedQuery, setInterpretedQuery] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const language = searchParams.get('language') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const freeOnly = searchParams.get('freeOnly') === 'true';
  const offerOnly = searchParams.get('offerOnly') === 'true';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page') || 1);

  const [inputQuery, setInputQuery] = useState(q);

  useEffect(() => {
    setInputQuery(q);
  }, [q]);

  useEffect(() => {
    fetchCategories()
      .then((cats) => setCategories(Array.isArray(cats) ? cats : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSearchHistory()
        .then((items) => setHistory(Array.isArray(items) ? items : []))
        .catch(() => {});
    }
  }, [isAuthenticated, q]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = {
      ...(q ? { q } : {}),
      ...(category ? { category } : {}),
      ...(language ? { language } : {}),
      ...(minPrice !== '' ? { minPrice } : {}),
      ...(maxPrice !== '' ? { maxPrice } : {}),
      ...(minRating !== '' ? { minRating } : {}),
      ...(freeOnly ? { freeOnly: true } : {}),
      ...(offerOnly ? { offerOnly: true } : {}),
      sort,
      page,
      limit: 12,
    };

    searchBooks(params)
      .then((res) => {
        if (!active) return;
        if (!res || !Array.isArray(res.books)) {
          setBooks([]);
          setError('Unable to load books from the catalog server.');
          return;
        }
        setBooks(res.books);
        setInterpretedQuery(res.interpretedQuery || null);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, language, minPrice, maxPrice, minRating, freeOnly, offerOnly, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateParam('q', inputQuery.trim());
  };

  const resetFilters = () => {
    setInputQuery('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-4">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">
          Explore the Catalog
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder='Try conversational search: "Find books about space exploration for kids"'
              className="w-full rounded-full border border-paper-border bg-surface py-2.5 pl-10 pr-4 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <VoiceSearchButton
            onTranscript={(text) => {
              setInputQuery(text);
            }}
          />
          <Button type="submit">Search</Button>
          {searchParams.toString() ? (
            <Button variant="secondary" onClick={resetFilters}>
              <X className="h-4 w-4" /> Clear
            </Button>
          ) : null}
        </form>

        {interpretedQuery ? (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sage/40 bg-sage-soft px-4 py-2.5 text-xs text-ink">
            <span className="font-semibold">Natural-Language Intent:</span>
            {interpretedQuery.keywords?.map((kw) => (
              <span key={kw} className="rounded-full bg-surface px-2.5 py-0.5">{kw}</span>
            ))}
            {interpretedQuery.extractedFilters?.maxPrice ? (
              <span className="rounded-full bg-surface px-2.5 py-0.5">
                max ₹{interpretedQuery.extractedFilters.maxPrice}
              </span>
            ) : null}
            {interpretedQuery.extractedFilters?.freeOnly ? (
              <span className="rounded-full bg-surface px-2.5 py-0.5">Free Only</span>
            ) : null}
          </div>
        ) : null}

        {history.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <History className="h-3.5 w-3.5" />
            <span>Recent searches:</span>
            {history.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParam('q', item.query)}
                className="rounded-full border border-paper-border bg-surface px-3 py-1 hover:border-accent hover:text-accent"
              >
                {item.query}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3">
          <Card className="space-y-4">
            <div className="flex items-center gap-2 border-b border-paper-border pb-3">
              <Filter className="h-4 w-4 text-accent" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Refine Results
              </h2>
            </div>

            <Select
              label="Category"
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              label="Sort By"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Releases</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Select>

            <Select
              label="Language"
              value={language}
              onChange={(e) => updateParam('language', e.target.value)}
            >
              <option value="">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Urdu">Urdu</option>
            </Select>

            <Select
              label="Minimum Rating"
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5 Stars &amp; Up</option>
              <option value="4">4.0 Stars &amp; Up</option>
              <option value="3">3.0 Stars &amp; Up</option>
            </Select>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Min ₹
                </label>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-paper-border bg-surface px-3 py-1.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Max ₹
                </label>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-paper-border bg-surface px-3 py-1.5 text-sm text-ink"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1 text-sm">
              <label className="flex items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(e) => updateParam('freeOnly', e.target.checked)}
                  className="rounded border-paper-border text-accent focus:ring-accent"
                />
                Free editions only
              </label>
              <label className="flex items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={offerOnly}
                  onChange={(e) => updateParam('offerOnly', e.target.checked)}
                  className="rounded border-paper-border text-accent focus:ring-accent"
                />
                Special offers only
              </label>
            </div>
          </Card>
        </aside>

        {/* Results */}
        <div className="space-y-6 lg:col-span-9">
          <div className="flex items-center justify-between text-sm text-ink-muted">
            <p className="tabular-nums">
              {loading
                ? 'Searching catalog...'
                : `${pagination.total} ${pagination.total === 1 ? 'edition' : 'editions'} found${
                    q ? ` for "${q}"` : ''
                  }`}
            </p>
          </div>

          {error ? (
            <Card className="border-accent/40 bg-accent-soft text-sm text-ink">
              {error}
            </Card>
          ) : loading ? (
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-2xl bg-paper-subtle" />
              ))}
            </div>
          ) : books.length === 0 ? (
            <EmptyState
              title="No Results Found"
              description={
                q
                  ? `No published eBooks matched "${q}". Try another title, author, ISBN, or clear active filters.`
                  : 'No published eBooks matched the selected filters.'
              }
              action={<Button onClick={resetFilters}>Reset All Filters</Button>}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => updateParam('page', nextPage)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExploreBooksPage;
