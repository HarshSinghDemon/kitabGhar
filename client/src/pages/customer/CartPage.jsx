import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BookCover from '../../components/ui/BookCover.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import useCart from '../../hooks/useCart.js';
import { fetchCart, updateCartQuantity } from '../../services/commerceService.js';

export function CartPage() {
  const navigate = useNavigate();
  const { removeFromCart, refreshCommerceState } = useCart();
  const [cart, setCart] = useState({ items: [], summary: { subtotalAmount: 0, discountAmount: 0, totalAmount: 0 } });
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCart = async (couponCode = coupon) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCart(couponCode);
      setCart(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load your shopping cart.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart('');
  }, []);

  const handleQtyChange = async (ebookId, quantity) => {
    setError(null);
    try {
      const data = await updateCartQuantity(ebookId, Number(quantity));
      setCart(data);
      await refreshCommerceState();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update item quantity.');
    }
  };

  const handleRemove = async (ebookId) => {
    setError(null);
    try {
      const data = await removeFromCart(ebookId);
      setCart(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to remove item from cart.');
    }
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading shopping cart...</p>;
  if (error && cart.items.length === 0) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Your shopping cart is empty"
        description="Browse our catalog to add digital editions in PDF, EPUB, or MOBI format."
        action={
          <Link to="/explore" className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
            Explore Catalog
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Shopping Cart</h2>
        {cart.items.map((item) => {
          const book = item.ebook;
          if (!book) return null;
          const unitPrice = Number(book.discountPrice ?? book.price);
          return (
            <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Link to={`/books/${book.slug}`} className="w-16 shrink-0">
                  <BookCover src={book.coverImageUrl} title={book.title} />
                </Link>
                <div>
                  <Link to={`/books/${book.slug}`} className="font-editorial text-lg font-bold text-ink dark:text-white">
                    {book.title}
                  </Link>
                  <p className="text-xs text-ink-muted">{book.author?.penName}</p>
                  <p className="mt-1 text-sm font-semibold text-ink dark:text-white">₹{unitPrice.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={item.quantity}
                  onChange={(e) => handleQtyChange(book.id, e.target.value)}
                  className="rounded-lg border border-paper-border bg-surface px-2.5 py-1.5 text-sm  bg-surface text-ink"
                >
                  {[1, 2, 3, 4, 5].map((q) => (
                    <option key={q} value={q}>Qty {q}</option>
                  ))}
                </select>
                <Button variant="ghost" size="sm" onClick={() => handleRemove(book.id)}>
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="lg:col-span-4">
        <Card className="space-y-4">
          <h3 className="font-editorial text-xl font-bold text-ink dark:text-white">Order Summary</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadCart(coupon);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Coupon (e.g. KITAB10)"
              className="flex-1 rounded-lg border border-paper-border bg-surface px-3 py-1.5 text-sm  bg-surface text-ink"
            />
            <Button type="submit" variant="secondary" size="sm">Apply</Button>
          </form>

          <div className="space-y-2 border-t border-paper-border pt-3 text-sm ">
            <div className="flex justify-between">
              <span className="text-ink-muted">Subtotal</span>
              <span>₹{cart.summary.subtotalAmount.toFixed(2)}</span>
            </div>
            {cart.summary.discountAmount > 0 ? (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>Discount ({cart.summary.couponCode})</span>
                <span>-₹{cart.summary.discountAmount.toFixed(2)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-paper-border pt-2 text-base font-bold ">
              <span>Total</span>
              <span>₹{cart.summary.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={() =>
              navigate(
                `/dashboard/checkout${cart.summary.couponCode ? `?coupon=${encodeURIComponent(cart.summary.couponCode)}` : ''}`
              )
            }
          >
            Proceed to Checkout
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default CartPage;
