import {
  Bell,
  Bookmark,
  BookOpen,
  Clock,
  Home,
  LogOut,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandMark from './BrandMark.jsx';
import useAuth from '../hooks/useAuth.js';

const RAIL_ITEMS = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  {
    to: '/library',
    label: 'Library',
    icon: BookOpen,
    match: (p) => p === '/library' || p.startsWith('/books/'),
  },
  {
    to: '/schedule',
    label: 'Schedule',
    icon: Clock,
    match: (p) => p === '/schedule' || p === '/dashboard/history',
  },
  {
    to: '/bookmarks',
    label: 'Bookmarks',
    icon: Bookmark,
    match: (p) => p === '/bookmarks' || p === '/dashboard/bookmarks',
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    match: (p) => p === '/settings' || p === '/dashboard/settings' || p === '/dashboard/profile',
  },
];

function StaggeredMenuIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
      <path d="M1 2H10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1 7H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1 12H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function LayoutShell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const displayName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`
    : user?.username || 'Alexander Mark';

  const avatarLetter = displayName.slice(0, 1).toUpperCase();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(`/library${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const secondaryLinks = [
    { to: '/', label: 'Home Dashboard' },
    { to: '/library', label: 'Library Carousel' },
    { to: '/explore', label: 'Full Catalog Search' },
    { to: '/dashboard', label: 'Reader Workspace' },
    { to: '/dashboard/library', label: 'My Personal Library' },
    { to: '/dashboard/wishlist', label: 'Wishlist' },
    { to: '/dashboard/cart', label: 'Shopping Cart' },
    { to: '/dashboard/orders', label: 'Orders & Invoices' },
    { to: '/subscriptions', label: 'Memberships' },
    { to: '/dashboard/campus-library', label: 'Campus Library Record' },
    { to: '/dashboard/support', label: 'Support Tickets' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#DDD8CE] md:p-5 lg:p-6 flex justify-center">
      <div className="relative flex w-full max-w-[1380px] min-h-[calc(100vh-3rem)] bg-[#F6F3EC] text-[#1F1E1C] md:rounded-[20px] shadow-[0_24px_60px_rgba(30,27,22,0.14)] overflow-hidden">
        {/* Fixed Left Vertical Icon Rail (76px wide) */}
        <aside
          aria-label="Primary Navigation"
          className="hidden md:flex w-[76px] shrink-0 flex-col items-center justify-between border-r border-[#E6E0D6] bg-[#F6F3EC] py-7 z-30"
        >
          <Link to="/" title="KitabGhar Home" className="text-[#1F1E1C] transition hover:text-[#DF6C6C]">
            <BrandMark className="h-7 w-7" />
          </Link>

          <nav className="flex flex-col items-center gap-6">
            {RAIL_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-label={item.label}
                  className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                    active
                      ? 'bg-[#DF6C6C] text-white shadow-[0_6px_16px_rgba(223,108,108,0.4)]'
                      : 'text-[#2D2B28] hover:bg-[#ECE7DD]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                  <span className="pointer-events-none absolute left-14 z-50 hidden whitespace-nowrap rounded-full bg-[#2B2A29] px-3 py-1 text-xs font-medium text-white shadow-md group-hover:block">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open full workspace menu"
            title="Menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#2D2B28] transition hover:bg-[#ECE7DD]"
          >
            <StaggeredMenuIcon />
          </button>
        </aside>

        {/* Secondary Navigation Drawer */}
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-[#1F1E1C]/35" onClick={() => setDrawerOpen(false)} />
            <aside className="relative z-10 flex w-72 flex-col border-r border-[#E6E0D6] bg-[#FAF8F4] p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-4">
                <Link to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2.5 text-[#1F1E1C]">
                  <BrandMark className="h-6 w-6" />
                  <span className="font-editorial text-xl font-medium">KitabGhar</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1.5 text-[#5E5B55] hover:bg-[#ECE7DD]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1">
                {secondaryLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`block rounded-full px-3.5 py-2 text-sm transition ${
                      location.pathname === item.to
                        ? 'bg-[#DF6C6C] font-medium text-white'
                        : 'text-[#5E5B55] hover:bg-[#ECE7DD] hover:text-[#1F1E1C]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}

                {user?.role === 'author' ? (
                  <Link to="/author-dashboard" onClick={() => setDrawerOpen(false)} className="block rounded-full px-3.5 py-2 text-sm font-medium text-[#DF6C6C] hover:bg-[#DF6C6C]/10">
                    Author Studio
                  </Link>
                ) : null}
                {user?.role === 'publisher' ? (
                  <Link to="/publisher-dashboard" onClick={() => setDrawerOpen(false)} className="block rounded-full px-3.5 py-2 text-sm font-medium text-[#DF6C6C] hover:bg-[#DF6C6C]/10">
                    Publisher Portal
                  </Link>
                ) : null}
                {['librarian', 'institutional_admin', 'admin'].includes(user?.role) ? (
                  <Link to="/library-ops" onClick={() => setDrawerOpen(false)} className="block rounded-full px-3.5 py-2 text-sm font-medium text-[#DF6C6C] hover:bg-[#DF6C6C]/10">
                    Institutional Library
                  </Link>
                ) : null}
                {user?.role === 'admin' ? (
                  <Link to="/admin" onClick={() => setDrawerOpen(false)} className="block rounded-full px-3.5 py-2 text-sm font-medium text-[#DF6C6C] hover:bg-[#DF6C6C]/10">
                    Platform Admin
                  </Link>
                ) : null}
              </nav>

              <div className="border-t border-[#E6E0D6] pt-4 space-y-2">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-[#DF6C6C] hover:bg-[#DF6C6C]/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 rounded-full border border-[#E6E0D6] py-2 text-center text-xs font-medium text-[#1F1E1C] hover:bg-[#ECE7DD]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 rounded-full bg-[#2B2A29] py-2 text-center text-xs font-medium text-white"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : null}

        {/* Main Workspace Area */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Non-interactive vertical open-book center-spine gradient overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0 editorial-spine-overlay z-20"
          />
          {/* Clean Top Bar (78px high, transparent, no border) */}
          <header className="relative z-30 flex h-[78px] items-center justify-between gap-4 bg-transparent px-5 sm:px-10 lg:px-12">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6E0D6] text-[#1F1E1C] md:hidden"
              >
                <StaggeredMenuIcon />
              </button>

              <form onSubmit={handleSearch} className="relative flex w-full max-w-md items-center gap-2.5">
                <Search className="h-[15px] w-[15px] shrink-0 text-[#4A4742]" strokeWidth={1.8} />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchTerm(next);
                    if (location.pathname === '/library') {
                      navigate(`/library${next.trim() ? `?q=${encodeURIComponent(next.trim())}` : ''}`, { replace: true });
                    }
                  }}
                  placeholder="Search book name, author, edition..."
                  className="w-full border-0 bg-transparent py-1.5 text-[13.5px] text-[#1F1E1C] placeholder:text-[#9A958C] focus:outline-none"
                />
              </form>
            </div>

            <div className="flex shrink-0 items-center gap-5">
              <Link
                to={user ? '/dashboard/profile' : '/login'}
                className="flex items-center gap-2.5 transition hover:opacity-80"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3A4A43] text-xs font-medium text-white shadow-sm">
                  {avatarLetter}
                </span>
                <span className="hidden text-[13px] font-medium text-[#1F1E1C] sm:inline">
                  {displayName}
                </span>
              </Link>

              <Link
                to={user ? '/dashboard/notifications' : '/login'}
                title="Notifications"
                aria-label="Notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-full text-[#1F1E1C] transition hover:bg-[#ECE7DD]"
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#DF6C6C]" />
              </Link>
            </div>
          </header>

          {/* Page Content */}
          <main className="relative z-10 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default LayoutShell;
