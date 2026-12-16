import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCover from '../../components/ui/BookCover.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import useCart from '../../hooks/useCart.js';
import { fetchWishlist } from '../../services/commerceService.js';

export function WishlistPage() {
  const { toggleWishlist, addToCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchWishlist()
      .then(setItems)
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load your saved wishlist.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p className="text-sm text-ink-muted">Loading wishlist...</p>;
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save books you plan to read next while browsing the catalog."
        action={
          <Link to="/explore" className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
            Browse Books
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Saved Wishlist</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((w) => {
          const book = w.ebook;
          if (!book) return null;
          return (
            <Card key={w.id} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Link to={`/books/${book.slug}`} className="w-16 shrink-0">
                  <BookCover src={book.coverImageUrl} title={book.title} />
                </Link>
                <div>
                  <Link to={`/books/${book.slug}`} className="font-editorial text-lg font-medium text-ink hover:text-accent">
                    {book.title}
                  </Link>
                  <p className="text-xs text-ink-muted">{book.author?.penName}</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-accent">
                    ₹{Number(book.discountPrice ?? book.price).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  onClick={async () => {
                    await addToCart(book.id, 1);
                  }}
                >
                  Move to Cart
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await toggleWishlist(book.id);
                    load();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default WishlistPage;
