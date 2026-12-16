import { Heart, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import useCart from '../../hooks/useCart.js';
import BookCover from './BookCover.jsx';

/**
 * Editorial hardcover book shelf presentation matching Reference 1 & 2:
 * Artwork takes center stage with layered physical shadow and clean typography underneath.
 */
export function BookCard({ book, elevated = false, compact = false, onFeedback = null }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { wishlistIds, toggleWishlist, addToCart } = useCart();

  const price = Number(book.price || 0);
  const discountPrice =
    book.discountPrice !== null && book.discountPrice !== undefined ? Number(book.discountPrice) : null;
  const isFree = price === 0;
  const inWishlist = wishlistIds.has(book.id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const added = await toggleWishlist(book.id);
      if (onFeedback) onFeedback(added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      // handled cleanly in context or feedback
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(book.id, 1);
      if (onFeedback) onFeedback(`Added "${book.title}" to cart`);
    } catch {
      // handled gracefully
    }
  };

  return (
    <article className={`group flex flex-col ${elevated ? '-translate-y-2' : ''}`}>
      <Link to={`/books/${book.slug || book.id}`} className="block space-y-3">
        <div className="relative">
          <BookCover
            src={book.coverImageUrl}
            title={book.title}
            author={book.author?.penName}
            size={elevated ? 'lg' : 'md'}
          />

          {/* Subtle hover-revealed quick actions rather than noisy badges cluttering cover art */}
          <div className="absolute right-2 top-2 flex gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border border-paper-border/80 bg-surface/95 shadow-sm transition ${
                inWishlist ? 'text-accent' : 'text-ink-muted hover:text-accent'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${inWishlist ? 'fill-current' : ''}`} />
            </button>
            {!compact && !isFree ? (
              <button
                type="button"
                onClick={handleAddToCart}
                aria-label={`Add ${book.title} to cart`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-paper-border/80 bg-surface/95 text-ink-muted shadow-sm transition hover:text-ink"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="font-sans text-[15px] font-medium leading-snug text-ink transition-colors group-hover:text-accent line-clamp-2">
            {book.title}
          </h3>
          <p className="text-xs italic text-ink-muted truncate">
            {book.author?.penName || book.category?.name || 'Editorial Edition'}
          </p>
          {!compact ? (
            <div className="flex items-center justify-between pt-0.5 text-xs">
              <span className="font-medium tabular-nums text-ink">
                {isFree ? (
                  <span className="text-sage">Free Edition</span>
                ) : discountPrice !== null ? (
                  <>
                    ₹{discountPrice.toFixed(0)}{' '}
                    <span className="ml-1 text-ink-muted line-through">₹{price.toFixed(0)}</span>
                  </>
                ) : (
                  `₹${price.toFixed(0)}`
                )}
              </span>
              {Number(book.averageRating) > 0 ? (
                <span className="text-[11px] tabular-nums text-ink-muted">
                  ★ {Number(book.averageRating).toFixed(1)}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

export default BookCard;
