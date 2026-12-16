import { ArrowLeft, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark.jsx';
import Badge from '../components/ui/Badge.jsx';
import useAuth from '../hooks/useAuth.js';
import useTheme from '../hooks/useTheme.js';

/**
 * Structured operational shell for Admin, Institutional Library, Author Studio, and Publisher Portal.
 * Styled identically in warm ivory/obsidian editorial tokens while preserving information density.
 */
export function DashboardLayout({ title, subtitle, navItems, children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isItemActive = (item) => {
    const [itemPath, itemQuery] = item.to.split('?');
    if (itemQuery) {
      if (location.pathname !== itemPath) return false;
      if (location.search === `?${itemQuery}`) return true;
      return Boolean(item.end && !location.search);
    }
    return item.end
      ? location.pathname === itemPath && !location.search
      : location.pathname === itemPath;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      {/* Desktop Operational Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-paper-border bg-surface lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-paper-border px-5">
          <Link to="/" className="flex items-center gap-2.5 text-ink">
            <BrandMark className="h-6 w-6 text-ink" />
            <span className="font-editorial text-lg font-medium">KitabGhar</span>
          </Link>
        </div>

        <div className="border-b border-paper-border px-5 py-4">
          <p className="truncate text-sm font-medium text-ink">
            {user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user?.username}
          </p>
          <div className="mt-1.5">
            <Badge tone="accent">{user?.roleName || user?.role}</Badge>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-ink-muted hover:bg-paper-subtle hover:text-ink'
                }`}
              >
                {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-paper-border p-3">
          <Link
            to="/dashboard/settings"
            className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-ink-muted hover:bg-paper-subtle hover:text-ink"
          >
            Account &amp; Password
          </Link>
          <Link
            to="/explore"
            className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-ink-muted hover:bg-paper-subtle hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Bookstore
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-full px-3.5 py-2 text-left text-sm font-medium text-accent hover:bg-accent-soft"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/45" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-surface p-4">
            <div className="flex items-center justify-between border-b border-paper-border pb-4">
              <div className="flex items-center gap-2">
                <BrandMark className="h-6 w-6" />
                <span className="font-editorial text-lg font-medium text-ink">KitabGhar</span>
              </div>
              <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-full p-1 hover:bg-paper-subtle">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`block rounded-full px-3.5 py-2 text-sm font-medium ${
                      active ? 'bg-accent text-white' : 'text-ink-muted hover:bg-paper-subtle'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-paper-border pt-3 space-y-1">
              <Link to="/dashboard/settings" onClick={() => setSidebarOpen(false)} className="block px-3.5 py-2 text-sm text-ink-muted">
                Change Password
              </Link>
              <button type="button" onClick={handleLogout} className="w-full px-3.5 py-2 text-left text-sm text-accent">
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-paper-border bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="rounded-full border border-paper-border p-1.5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-editorial text-xl font-medium text-ink">{title}</h1>
              {subtitle ? <p className="text-xs text-ink-muted">{subtitle}</p> : null}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border bg-paper text-ink-muted transition hover:text-ink"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
