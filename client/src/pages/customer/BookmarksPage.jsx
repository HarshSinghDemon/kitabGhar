import { ArrowUpRight, Bookmark, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCover from '../../components/ui/BookCover.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { deleteBookmark, fetchAllBookmarks } from '../../services/readerService.js';

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchAllBookmarks()
      .then((res) => setBookmarks(Array.isArray(res) ? res : []))
      .catch((err) => setError(err?.message || 'Unable to load bookmarks.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteBookmark(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err?.message || 'Unable to remove bookmark.');
    }
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading bookmarks...</p>;
  if (error) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink">
        {error}
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No saved bookmarks yet"
        description="While reading an eBook, click Bookmark to save pages or chapters for quick return."
        action={
          <Link to="/dashboard/library" className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
            Open My Library
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-paper-border pb-3">
        <h2 className="font-editorial text-2xl font-medium text-ink sm:text-3xl">Saved Bookmarks</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Jump straight back to marked pages and passages across your digital library.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {bookmarks.map((bm) => (
          <Card key={bm.id} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 shrink-0">
                <BookCover
                  src={bm.ebook?.coverImageUrl}
                  title={bm.ebook?.title || 'Book'}
                  author={bm.ebook?.author?.penName}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <Link
                  to={`/books/${bm.ebook?.slug || bm.ebookId}`}
                  className="block truncate font-editorial text-lg font-medium text-ink hover:text-accent"
                >
                  {bm.ebook?.title || `Book #${bm.ebookId}`}
                </Link>
                <p className="text-xs text-ink-muted truncate">{bm.ebook?.author?.penName}</p>
                <p className="text-xs font-medium text-accent">
                  {bm.label || 'Bookmark'}{bm.pageNumber ? ` • Page ${bm.pageNumber}` : ''}
                </p>
                <p className="text-[11px] text-ink-muted">
                  Saved {new Date(bm.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                to={`/reader/${bm.ebookId}`}
                title="Open in Reader"
                className="inline-flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper transition hover:opacity-90"
              >
                Read <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(bm.id)}
                aria-label="Delete bookmark"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-paper-border text-ink-muted transition hover:border-accent hover:text-accent"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default BookmarksPage;
