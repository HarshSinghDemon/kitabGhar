import {
  Heart,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import useCart from '../hooks/useCart.js';
import useTheme from '../hooks/useTheme.js';
import { autocompleteBooks } from '../services/bookService.js';
import BrandMark from './BrandMark.jsx';

export function Navbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const { cartItems, wishlistIds } = useCart();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions(null);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await autocompleteBooks(trimmed);
        setSuggestions(data);
      } catch {
        setSuggestions(null);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSuggestions(null);
    setMobileOpen(false);
    navigate(`/explore${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const workspacePath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'librarian' || user?.role === 'institutional_admin'
        ? '/library-ops'
        : user?.role === 'author'
          ? '/author-dashboard'
          : user?.role === 'publisher'
            ? '/publisher-dashboard'
            : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-paper-border bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link to="/" className="flex items-center gap-2.5 text-ink">
            <BrandMark className="h-7 w-7 text-ink" />
            <span className="font-editorial text-xl font-medium tracking-tight">KitabGhar</span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm text-ink-muted lg:flex">
            <Link to="/explore" className="transition hover:text-ink">
              Explore
            </Link>
            <Link to="/categories" className="transition hover:text-ink">
              Categories
            </Link>
            <Link to="/authors" className="transition hover:text-ink">
              Authors
            </Link>
            <Link to="/publishers" className="transition hover:text-ink">
              Publishers
            </Link>
            <Link to="/subscriptions" className="transition hover:text-ink">
              Memberships
            </Link>
            {user && ['librarian', 'institutional_admin', 'admin'].includes(user.role) ? (
              <Link to="/library-ops" className="font-medium text-accent transition hover:opacity-80">
                Institutional Library
              </Link>
            ) : null}
          </nav>
        </div>

        {/* Minimal borderless-feel editorial search */}
        <div className="relative hidden max-w-md flex-1 md:block">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search book name, author, ISBN, genre..."
              className="w-full rounded-full border border-transparent bg-surface/90 py-1.5 pl-9 pr-4 text-sm text-ink placeholder:text-ink-muted/80 focus:border-paper-border focus:bg-surface focus:outline-none"
            />
          </form>

          {suggestions && (suggestions.books?.length > 0 || suggestions.authors?.length > 0) ? (
            <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-paper-border bg-surface p-2 shadow-xl">
              {suggestions.books?.map((b) => (
                <Link
                  key={b.id}
                  to={`/books/${b.slug}`}
                  onClick={() => setSuggestions(null)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-paper-subtle"
                >
                  <span className="font-medium text-ink">{b.title}</span>
                  <span className="text-xs italic text-ink-muted">{b.author?.penName}</span>
                </Link>
              ))}
              {suggestions.authors?.map((a) => (
                <Link
                  key={`a-${a.id}`}
                  to={`/authors/${a.id}`}
                  onClick={() => setSuggestions(null)}
                  className="flex items-center justify-between rounded-xl px-3 py-1.5 text-xs text-accent hover:bg-paper-subtle"
                >
                  <span>Author: {a.penName}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-surface text-ink-muted transition hover:text-ink"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-surface text-ink-muted transition hover:text-accent"
              >
                <Heart className="h-4 w-4" />
                {wishlistIds.size > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                    {wishlistIds.size}
                  </span>
                ) : null}
              </Link>

              <Link
                to="/dashboard/cart"
                aria-label="Shopping Cart"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-surface text-ink-muted transition hover:text-ink"
              >
                <ShoppingBag className="h-4 w-4" />
                {cartItems.length > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                    {cartItems.length}
                  </span>
                ) : null}
              </Link>

              <Link
                to={workspacePath}
                className="hidden items-center gap-2 rounded-full border border-paper-border bg-surface px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-accent sm:inline-flex"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                  {(user?.profile?.firstName || user?.username || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span>{user?.profile?.firstName || user?.username || 'Reader'}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-surface text-ink-muted transition hover:text-accent sm:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-muted transition hover:text-ink"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-paper transition hover:opacity-90"
              >
                Create Account
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-surface text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-paper-border bg-surface px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, authors, ISBN..."
              className="w-full rounded-full border border-paper-border bg-paper px-4 py-2 text-sm text-ink"
            />
          </form>
          <div className="flex flex-col space-y-2 text-sm">
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink">Explore Books</Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink">Categories</Link>
            <Link to="/authors" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink">Authors</Link>
            <Link to="/publishers" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink">Publishers</Link>
            <Link to="/subscriptions" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink">Memberships</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink-muted">About Us</Link>
            <Link to="/faq" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink-muted">FAQ</Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-1.5 text-ink-muted">Contact</Link>
            {isAuthenticated ? (
              <>
                <Link to={workspacePath} onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-accent">
                  My Workspace ({user.roleName})
                </Link>
                <button type="button" onClick={handleLogout} className="py-1.5 text-left text-accent">
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-paper-border py-2 text-center text-ink">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-ink py-2 text-center text-paper">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

export default Navbar;
