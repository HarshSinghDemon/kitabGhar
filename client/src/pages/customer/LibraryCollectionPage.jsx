import { BookOpen, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import BookCover from '../../components/ui/BookCover.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { fetchReadingStats, updateShelfStatus } from '../../services/readerService.js';
import { fetchMyLibrary } from '../../services/userService.js';

export function LibraryCollectionPage({ filter = 'all', heading = 'My Library' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialShelf = searchParams.get('shelf') || 'all';
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [shelfFilter, setShelfFilter] = useState(initialShelf);
  const [loading, setLoading] = useState(true);
  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api/v1';

  useEffect(() => {
    setShelfFilter(searchParams.get('shelf') || 'all');
  }, [searchParams]);

  const load = () => {
    setLoading(true);
    Promise.all([fetchMyLibrary(filter), fetchReadingStats().catch(() => null)])
      .then(([lib, st]) => {
        setItems(Array.isArray(lib) ? lib : []);
        setStats(st);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const visibleItems =
    shelfFilter === 'all'
      ? items
      : shelfFilter === 'free'
        ? items.filter((i) => i.acquisitionType === 'free')
        : items.filter((i) => i.readingStatus === shelfFilter);

  if (loading) return <p className="text-sm text-ink-muted">Loading your collection...</p>;

  if (items.length === 0) {
    return (
      <EmptyState
        title={`No books in ${heading}`}
        description="Explore the catalog to purchase digital editions or add free books to your shelf."
        action={
          <Link to="/explore" className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
            Explore Books
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper-border pb-4">
        <h2 className="font-editorial text-2xl font-medium text-ink sm:text-3xl">{heading}</h2>
        {stats ? (
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="accent">Reading Time: {stats.totalReadingMinutes} min</Badge>
            <Badge tone="success">Longest Streak: {stats.longestStreakDays} day(s)</Badge>
            <Badge>Bookmarks: {stats.bookmarksCount}</Badge>
            <Badge>Notes: {stats.annotationsCount}</Badge>
          </div>
        ) : null}
      </div>

      {filter === 'all' ? (
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All Books'],
            ['currently_reading', 'Currently Reading'],
            ['want_to_read', 'Want to Read'],
            ['completed', 'Completed'],
            ['free', 'Free Books'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setShelfFilter(key);
                if (key === 'all') setSearchParams({});
                else setSearchParams({ shelf: key });
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                shelfFilter === key
                  ? 'bg-accent text-white'
                  : 'border border-paper-border bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const book = item.ebook;
          if (!book) return null;
          const fullFiles = (book.files || []).filter((f) => !f.isSample);
          return (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div className="flex gap-4">
                <Link to={`/books/${book.slug}`} className="w-24 shrink-0">
                  <BookCover src={book.coverImageUrl} title={book.title} author={book.author?.penName} />
                </Link>
                <div className="space-y-1.5 min-w-0">
                  <Badge tone="accent">{item.acquisitionType}</Badge>
                  <Link to={`/books/${book.slug}`}>
                    <h3 className="font-editorial text-lg font-medium text-ink hover:text-accent line-clamp-2">
                      {book.title}
                    </h3>
                  </Link>
                  <p className="text-xs italic text-ink-muted">{book.author?.penName}</p>
                  <select
                    value={item.readingStatus || 'want_to_read'}
                    onChange={async (e) => {
                      await updateShelfStatus(book.id, e.target.value);
                      load();
                    }}
                    className="mt-1 rounded-full border border-paper-border bg-paper px-3 py-1 text-xs text-ink"
                  >
                    <option value="want_to_read">Want to Read</option>
                    <option value="currently_reading">Currently Reading</option>
                    <option value="completed">Completed</option>
                  </select>
                  {item.progress ? (
                    <p className="text-xs font-medium tabular-nums text-accent">
                      Progress: {Number(item.progress.progressPercent || 0).toFixed(0)}%
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-paper-border pt-3">
                <Link
                  to={`/reader/${book.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-paper transition hover:opacity-90"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read Online
                </Link>
                {fullFiles.map((file) => (
                  <a
                    key={file.id}
                    href={`${apiBase}/books/${book.id}/download/${file.format}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-sage hover:text-sage"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {file.format.toUpperCase()}
                  </a>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default LibraryCollectionPage;
