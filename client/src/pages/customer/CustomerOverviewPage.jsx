import { ArrowUpRight, Bell, BookOpen, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../../components/ui/BookCard.jsx';
import BookCover from '../../components/ui/BookCover.jsx';
import useAuth from '../../hooks/useAuth.js';
import { saveReaderPreferences } from '../../services/readerService.js';
import { fetchCustomerDashboard } from '../../services/userService.js';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCurrentWeekDates() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  return WEEK_DAYS.map((label, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - dayOfWeek + idx);
    return {
      label,
      dateNum: d.getDate(),
      isToday: idx === dayOfWeek,
    };
  });
}

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeProgressIdx, setActiveProgressIdx] = useState(0);
  const [scheduledDays, setScheduledDays] = useState(['Tue', 'Thu', 'Sat']);

  useEffect(() => {
    fetchCustomerDashboard()
      .then((res) => {
        setData(res);
        if (Array.isArray(res?.readingPreferences?.readingScheduleDays)) {
          setScheduledDays(res.readingPreferences.readingScheduleDays);
        }
      })
      .catch((err) => setError(err?.message || 'Unable to load your reading dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const toggleScheduleDay = async (dayLabel) => {
    const next = scheduledDays.includes(dayLabel)
      ? scheduledDays.filter((d) => d !== dayLabel)
      : [...scheduledDays, dayLabel];
    setScheduledDays(next);
    try {
      await saveReaderPreferences({
        ...(data?.readingPreferences || {}),
        readingScheduleDays: next,
      });
    } catch {
      // keep responsive UI state gracefully
    }
  };

  if (loading) return <p className="text-sm text-ink-muted">Opening your reading studio...</p>;
  if (error || !data) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink">
        {error || 'Unable to load dashboard metrics.'}
      </div>
    );
  }

  const firstName = user?.profile?.firstName || user?.username || 'Reader';
  const progressList = data.readingProgress || [];
  const libraryBooks = (data.libraryItems || []).map((l) => l.ebook).filter(Boolean);

  // Active book for right-hand showcase & hero Continue CTA
  const safeIdx = progressList.length > 0 ? activeProgressIdx % progressList.length : 0;
  const activeSession = progressList[safeIdx] || null;
  const spotlightBook = activeSession?.ebook || libraryBooks[0] || data.recommendedBooks?.[0] || null;
  const totalPages = activeSession?.totalPages || spotlightBook?.pageCount || 300;
  const currentPage =
    activeSession?.currentPage ||
    Math.max(1, Math.round((Number(activeSession?.progressPercent || 0) / 100) * totalPages));

  const weekCells = getCurrentWeekDates();
  const notifications = data.notifications || [];
  const sharedActivity = data.sharedActivity || [];
  const seriesCollections = data.seriesCollections || [];
  const popularBooks = data.popularBooks?.length > 0 ? data.popularBooks : data.recommendedBooks || [];
  const newReleases = data.newReleases || [];

  return (
    <div className="grid gap-10 xl:grid-cols-12">
      {/* Left/Center Editorial Reading Stream (Reference 1 Primary Column) */}
      <div className="space-y-12 xl:col-span-7">
        {/* Hero Greeting */}
        <section className="space-y-5">
          <h1 className="font-editorial text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Happy reading,
            <br />
            {firstName}
          </h1>
          <p className="font-reading max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            {spotlightBook
              ? `You are exploring "${spotlightBook.title}"${activeSession ? ` (${Number(activeSession.progressPercent || 0).toFixed(0)}% complete)` : ''}. Continue your session or pick a curated edition from your shelf below.`
              : 'Your personal reading space is ready. Discover multi-format editions and track every page cleanly across devices.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {spotlightBook ? (
              <Link
                to={`/reader/${spotlightBook.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper transition hover:opacity-90"
              >
                Start reading <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper transition hover:opacity-90"
              >
                Discover books <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              to="/dashboard/library"
              className="rounded-full border border-paper-border bg-surface px-4 py-2 text-xs font-medium text-ink transition hover:border-accent"
            >
              My Library ({data.stats.totalBooksOwned})
            </Link>
            <Link
              to="/dashboard/orders"
              className="rounded-full border border-paper-border bg-surface px-4 py-2 text-xs font-medium text-ink transition hover:border-accent"
            >
              Orders ({data.stats.recentPurchasesCount})
            </Link>
          </div>
        </section>

        {/* Popular Now (Hardcover Editorial Row — Reference 1) */}
        {popularBooks.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-medium text-ink sm:text-2xl">Popular Now</h2>
              <Link to="/explore?sort=popular" className="text-xs font-medium text-ink-muted hover:text-accent">
                •• View all
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {popularBooks.slice(0, 4).map((book) => (
                <BookCard key={book.id} book={book} compact />
              ))}
            </div>
          </section>
        ) : null}

        {/* New Series Collection (Reference 1 Series Strip with Mini Covers & Volume Count) */}
        {seriesCollections.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-medium text-ink sm:text-2xl">
                New Series Collection
              </h2>
              <Link to="/categories" className="text-xs font-medium text-ink-muted hover:text-accent">
                •• All series
              </Link>
            </div>
            <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-surface px-5">
              {seriesCollections.map((col) => (
                <Link
                  key={col.id}
                  to={`/explore?category=${encodeURIComponent(col.slug)}`}
                  className="flex items-center justify-between gap-4 py-4 transition hover:opacity-85"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex -space-x-3 shrink-0">
                      {col.coverBooks.map((cb) => (
                        <div key={cb.id} className="w-10">
                          <BookCover src={cb.coverImageUrl} title={cb.title} />
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-editorial text-base font-medium text-ink">{col.name}</p>
                      <p className="text-xs italic text-ink-muted">Curated multi-edition shelf</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-ink-muted">
                    {col.volumeCount} vol
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* New Releases & Recommended for You & Recently Added */}
        {newReleases.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-medium text-ink sm:text-2xl">New Releases</h2>
              <Link to="/explore?sort=newest" className="text-xs font-medium text-ink-muted hover:text-accent">
                Browse newest →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {newReleases.slice(0, 4).map((book) => (
                <BookCard key={book.id} book={book} compact />
              ))}
            </div>
          </section>
        ) : null}

        {data.recommendedBooks?.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-medium text-ink sm:text-2xl">Recommended for You</h2>
              <Link to="/explore" className="text-xs font-medium text-ink-muted hover:text-accent">
                Discover more →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {data.recommendedBooks.slice(0, 4).map((book) => (
                <BookCard key={book.id} book={book} compact />
              ))}
            </div>
          </section>
        ) : null}

        {libraryBooks.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-medium text-ink sm:text-2xl">Recently Added to My Library</h2>
              <Link to="/dashboard/library" className="text-xs font-medium text-ink-muted hover:text-accent">
                All library books →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {libraryBooks.slice(0, 4).map((book) => (
                <BookCard key={book.id} book={book} compact />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* Right-Hand Reading & Activity Panel (Reference 1 Right Side) */}
      <aside className="space-y-8 xl:col-span-5 xl:border-l xl:border-paper-border xl:pl-8">
        {/* Current Book Spread Showcase */}
        {spotlightBook ? (
          <div className="space-y-4 rounded-2xl border border-paper-border bg-surface p-6">
            <div className="flex items-start gap-5">
              <Link to={`/reader/${spotlightBook.id}`} className="w-28 shrink-0">
                <BookCover
                  src={spotlightBook.coverImageUrl}
                  title={spotlightBook.title}
                  author={spotlightBook.author?.penName}
                  size="lg"
                />
              </Link>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/books/${spotlightBook.slug || spotlightBook.id}`}
                    className="font-editorial text-2xl font-normal leading-tight text-ink hover:text-accent"
                  >
                    {spotlightBook.title}
                  </Link>
                  {progressList.length > 1 ? (
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveProgressIdx((prev) => (prev - 1 + progressList.length) % progressList.length)
                        }
                        aria-label="Previous active book"
                        className="rounded-full border border-paper-border p-1 text-ink-muted hover:text-ink"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveProgressIdx((prev) => (prev + 1) % progressList.length)}
                        aria-label="Next active book"
                        className="rounded-full border border-paper-border p-1 text-ink-muted hover:text-ink"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                <p className="text-sm font-medium tabular-nums">
                  <span className="text-accent">{currentPage}</span> /{' '}
                  <span className="text-ink-muted">{totalPages} pages</span>
                </p>

                <p className="font-reading text-xs leading-relaxed text-ink-muted line-clamp-3">
                  {spotlightBook.summary || spotlightBook.description}
                </p>
                <p className="text-xs italic text-ink-muted">— {spotlightBook.author?.penName || 'Author'}</p>
              </div>
            </div>

            {/* Subtle Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-subtle">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${Math.min(100, Number(activeSession?.progressPercent || 0))}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] tabular-nums text-ink-muted">
                <span>{data.stats.totalReadingMinutes || 0} min total read</span>
                <span>{data.stats.streakDays || 0} day streak</span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Schedule Reading (Interactive Week Strip Persisted in Reader Preferences) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-medium text-ink">Schedule Reading</h2>
            <span className="text-xs text-ink-muted">Tap days to set goals</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 rounded-2xl border border-paper-border bg-surface p-3 text-center">
            {weekCells.map((cell) => {
              const planned = scheduledDays.includes(cell.label);
              return (
                <button
                  key={cell.label}
                  type="button"
                  onClick={() => toggleScheduleDay(cell.label)}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs transition ${
                    cell.isToday
                      ? 'bg-paper-subtle font-semibold text-ink ring-1 ring-accent/40'
                      : planned
                        ? 'bg-accent-soft text-ink'
                        : 'text-ink-muted hover:bg-paper-subtle'
                  }`}
                >
                  <span className={cell.isToday || planned ? 'text-accent font-medium' : ''}>{cell.label}</span>
                  <span className="tabular-nums font-medium">{cell.dateNum}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Reader Friends & Shared Collaborative Reading Activity (Real Sharing Module) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-medium text-ink">Reader Friends &amp; Shared Notes</h2>
            <Link to="/dashboard/bookmarks" className="text-xs font-medium text-ink-muted hover:text-accent">
              Bookmarks ({data.stats.bookmarksCount || 0})
            </Link>
          </div>
          <div className="rounded-2xl border border-paper-border bg-surface p-4">
            {sharedActivity.length > 0 ? (
              <div className="divide-y divide-paper-border">
                {sharedActivity.map((item) => {
                  const name = item.author?.profile
                    ? `${item.author.profile.firstName} ${item.author.profile.lastName}`
                    : 'KitabGhar Reader';
                  return (
                    <div key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper-subtle font-editorial text-sm font-medium text-ink">
                        {name.slice(0, 1)}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-medium text-ink">{name}</p>
                        <p className="font-reading text-xs italic text-ink-muted line-clamp-2">
                          {item.message}
                        </p>
                        <div className="flex items-center justify-between text-[11px]">
                          <Link
                            to={`/books/${item.ebook?.slug || item.ebookId}`}
                            className="font-medium text-accent hover:underline"
                          >
                            ✓ {item.ebook?.title || 'Shared Edition'}
                          </Link>
                          <span className="text-ink-muted">
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-start gap-3 py-2 text-xs text-ink-muted">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="font-medium text-ink">No collaborative reading notes yet</p>
                  <p className="mt-0.5">
                    Share an expiring link from the Online Reader to invite peers into chapter discussions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Notifications & Quick Purchases */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-medium text-ink">Notifications &amp; Orders</h2>
            <Link to="/dashboard/notifications" className="text-xs font-medium text-ink-muted hover:text-accent">
              All notifications →
            </Link>
          </div>
          <div className="space-y-2 rounded-2xl border border-paper-border bg-surface p-4 text-xs">
            {notifications.length > 0 ? (
              notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="flex items-start gap-2.5 border-b border-paper-border/70 pb-2 last:border-0 last:pb-0">
                  <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink">{n.title}</p>
                    <p className="text-ink-muted line-clamp-1">{n.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="flex items-center gap-2 text-ink-muted">
                <BookOpen className="h-3.5 w-3.5 text-sage" /> All caught up — no unread alerts.
              </p>
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}

export default CustomerOverviewPage;
