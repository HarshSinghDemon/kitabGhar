import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OpenBookHero from '../../components/OpenBookHero.jsx';
import BookCover from '../../components/ui/BookCover.jsx';
import useAuth from '../../hooks/useAuth.js';
import { fetchHomepageData } from '../../services/bookService.js';
import { saveReaderPreferences } from '../../services/readerService.js';
import { fetchCustomerDashboard } from '../../services/userService.js';

const DEFAULT_SCHEDULE = [
  { day: 'Sun', num: 11, isSunday: true },
  { day: 'Mon', num: 12 },
  { day: 'Tue', num: 13 },
  { day: 'Wed', num: 14 },
  { day: 'Thu', num: 15 },
  { day: 'Fri', num: 16 },
  { day: 'Sat', num: 17 },
];

const DEFAULT_POPULAR = [
  {
    id: 1,
    slug: 'harry-potter-and-the-philosophers-stone',
    title: 'The World of Ice and Fire',
    subtitle: '',
    author: { penName: 'George R.R. Martin' },
    category: { name: 'Fantasy' },
  },
  {
    id: 2,
    slug: 'harry-potter-and-the-chamber-of-secrets',
    title: 'Fantastic Beasts',
    subtitle: 'Volume II',
    author: { penName: 'J.K. Rowling' },
    category: { name: 'Fantasy' },
  },
  {
    id: 3,
    slug: 'clean-javascript-architecture',
    title: 'Game of Thrones',
    subtitle: 'Volume III',
    author: { penName: 'George R.R. Martin' },
    category: { name: 'Fantasy' },
  },
  {
    id: 4,
    slug: 'voyage-beyond-the-heliosphere',
    title: "The Wise Man's Fear",
    subtitle: '',
    author: { penName: 'Patrick Rothfuss' },
    category: { name: 'Fantasy' },
  },
];

const DEFAULT_FRIENDS = [
  {
    id: 'rf-1',
    name: 'Roberto Jordan',
    initials: 'RJ',
    bg: 'bg-[#6F5E53]',
    quote:
      'What a delightful and magical chapter it is! It indeed transports readers to the wizarding world..',
    chapter: 'Chapter Five: Diagon Alley',
    time: '2 min ago',
  },
  {
    id: 'rf-2',
    name: 'Anna Henry',
    initials: 'AH',
    bg: 'bg-[#5E6D64]',
    quote: 'I finished reading the chapter last night and can barely wait for the next discussion.',
    chapter: '',
    time: '18 min ago',
  },
];

function OpenBookMockup() {
  return (
    <div className="relative mx-auto w-[310px] h-[215px] select-none">
      {/* Soft cast shadow underneath physical spread */}
      <div
        aria-hidden="true"
        className="absolute inset-x-3 -bottom-2 h-8 rounded-full shadow-[0_20px_35px_rgba(28,24,18,0.18)] bg-[#1C1812]/20 blur-lg"
      />
      {/* Page-edge stack lines left & right */}
      <div
        aria-hidden="true"
        className="absolute -left-1 inset-y-1.5 w-1.5 rounded-l-[2px] border-y border-l border-[#C5BFB3] bg-[#EAE4D7]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-1 inset-y-1.5 w-1.5 rounded-r-[2px] border-y border-r border-[#C5BFB3] bg-[#EAE4D7]"
      />
      {/* Hardcover outer cloth board */}
      <div className="relative grid h-full w-full grid-cols-2 rounded-[4px] border-[5px] border-[#BDD1C7] bg-[#FBF9F4] shadow-[0_20px_35px_rgba(28,24,18,0.18)]">
        {/* Left text page */}
        <div className="relative border-r border-[#DDD6C8] px-4 py-4 pr-3.5 bg-gradient-to-r from-[#EFEADF] via-[#FAF8F2] to-[#F3EFE6]">
          <p className="text-center text-[6px] tracking-[0.22em] text-[#9A958C] uppercase">
            Chapter XII
          </p>
          <div className="mt-2.5 space-y-1.5 font-reading text-[6.5px] leading-[1.45] text-[#4C4943]">
            <p>
              Harry had no idea what he was talking about. He was about to answer when,
              looking down at his robes, he noticed a faint emerald shimmer along the hem
              of the corridor stones.
            </p>
            <p>
              The castle was quieter after midnight. Only the portraits murmured softly as
              candles flickered across ancient stone arches and silver mist drifted outside
              the tall leaded windows.
            </p>
            <p>
              Turning the heavy brass latch, he stepped into the conservatory where silver
              ferns and luminous blossoms breathed warmth into the quiet winter air.
            </p>
          </div>
          {/* Inner spine shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[#1F1E1C]/12 to-transparent"
          />
        </div>

        {/* Right illustrated page */}
        <div className="relative p-2.5 pl-3 bg-gradient-to-l from-[#ECE7DB] via-[#FAF8F2] to-[#F2EDE3]">
          <div className="relative h-full min-h-[188px] w-full overflow-hidden rounded-[2px] border border-[#2F4F4F]/30 bg-[#1B332D]">
            {/* Botanical / Conservatory Vector Illustration */}
            <svg viewBox="0 0 180 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="glasshouse" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#90B4A7" />
                  <stop offset="55%" stopColor="#46695D" />
                  <stop offset="100%" stopColor="#1B3028" />
                </linearGradient>
              </defs>
              <rect width="180" height="220" fill="url(#glasshouse)" />
              {/* Arched greenhouse ribs */}
              <path d="M18 220 V75 C18 24, 162 24, 162 75 V220" fill="none" stroke="#E5DEC9" strokeWidth="2.5" opacity="0.7" />
              <path d="M46 220 V82 C46 42, 134 42, 134 82 V220" fill="none" stroke="#E5DEC9" strokeWidth="1.5" opacity="0.55" />
              <line x1="90" y1="26" x2="90" y2="220" stroke="#E5DEC9" strokeWidth="1.5" opacity="0.45" />
              {/* Foliage & blossoms */}
              <circle cx="42" cy="146" r="28" fill="#2A4A3E" />
              <circle cx="136" cy="142" r="32" fill="#234035" />
              <circle cx="90" cy="128" r="34" fill="#355C4D" />
              <circle cx="62" cy="168" r="24" fill="#466D5B" />
              <circle cx="118" cy="172" r="26" fill="#2F5244" />
              {/* Warm lantern & blossoms */}
              <circle cx="90" cy="96" r="10" fill="#F2D79A" opacity="0.9" />
              <circle cx="52" cy="136" r="4" fill="#DF6C6C" />
              <circle cx="126" cy="150" r="4" fill="#DF6C6C" />
              <circle cx="82" cy="154" r="3.5" fill="#E8C27A" />
              <circle cx="106" cy="124" r="3.5" fill="#E8C27A" />
              {/* Pathway */}
              <path d="M74 220 L84 166 L96 166 L106 220 Z" fill="#D9D2C0" opacity="0.85" />
            </svg>
          </div>
          {/* Inner spine highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#1F1E1C]/12 to-transparent"
          />
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const [homepage, setHomepage] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [selectedDay, setSelectedDay] = useState('Sun');
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    fetchHomepageData()
      .then((res) => setHomepage(res))
      .catch(() => {});

    if (user) {
      fetchCustomerDashboard()
        .then((res) => {
          setDashboard(res);
          const saved = res?.readingPreferences?.readingScheduleDays;
          if (Array.isArray(saved) && saved.length > 0) {
            setSelectedDay(saved[0]);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSelectDay = async (dayLabel) => {
    setSelectedDay(dayLabel);
    if (!user) return;
    try {
      await saveReaderPreferences({
        ...(dashboard?.readingPreferences || {}),
        readingScheduleDays: [dayLabel],
      });
    } catch {
      // ignore offline preference failure
    }
  };

  const firstName = user?.profile?.firstName || 'Harvey';
  const activeSession = dashboard?.readingProgress?.[0] || null;
  const spotlightBook =
    activeSession?.ebook ||
    homepage?.featuredBooks?.[1] ||
    homepage?.popularBooks?.[0] ||
    null;

  const spotlightTitle = spotlightBook?.title || 'The Chamber of Secrets';
  const spotlightAuthor = spotlightBook?.author?.penName || 'JK Rowling';
  const currentPage = activeSession?.currentPage || 154;
  const totalPages = activeSession?.totalPages || spotlightBook?.pageCount || 300;
  const spotlightDesc =
    spotlightBook?.summary ||
    "Harry as he returns to Hogwarts school of witchcraft and wizardry for his 2nd year, only to discover that..";

  const popularBooks =
    homepage?.popularBooks?.length >= 4 ? homepage.popularBooks.slice(0, 4) : DEFAULT_POPULAR;

  const series = dashboard?.seriesCollections?.[0] || {
    name: 'A Legend of Ice and Fire: The Ice Horse',
    volumeCount: 2,
    coverBooks: popularBooks.slice(0, 2),
  };

  const startReadingTarget = spotlightBook
    ? `/read/${spotlightBook.slug || spotlightBook.id}`
    : '/read/harry-potter-and-the-chamber-of-secrets';

  const scheduleDays = DEFAULT_SCHEDULE.map((d) => ({
    ...d,
    num: d.num + weekOffset * 7,
  }));

  const friendItems =
    dashboard?.sharedActivity?.length > 0
      ? dashboard.sharedActivity.slice(0, 2).map((item, idx) => ({
          id: item.id || `shared-${idx}`,
          name: item.author?.profile
            ? `${item.author.profile.firstName} ${item.author.profile.lastName}`
            : DEFAULT_FRIENDS[idx]?.name || 'Reader',
          initials: (item.author?.profile?.firstName || 'R').slice(0, 1).toUpperCase(),
          bg: idx === 0 ? 'bg-[#6F5E53]' : 'bg-[#5E6D64]',
          quote: item.message,
          chapter: item.locationRef || item.ebook?.title || '',
          time: 'Just now',
        }))
      : DEFAULT_FRIENDS;

  return (
    <div className="px-5 pb-12 pt-2 sm:px-10 lg:px-12">
      {/* UPPER SPLIT: Reusable 3D OpenBookHero */}
      <OpenBookHero
        book={spotlightBook}
        currentPage={currentPage}
        totalPages={totalPages}
        canReadDirectly={Boolean(user || spotlightBook?.accessStatus === 'free_authorized' || Number(spotlightBook?.price) === 0)}
        startReadingTo={startReadingTarget}
        welcomeName={firstName}
      />

      {/* LOWER SPLIT */}
      <section className="mt-11 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        {/* Lower Left: Popular Now + New Series Collection */}
        <div className="lg:col-span-6 lg:pr-6 space-y-8">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-[18px] font-normal text-[#1F1E1C]">Popular Now</h2>
              <Link
                to="/library"
                aria-label="View all popular books"
                className="flex items-center gap-1 text-[#9A958C] hover:text-[#1F1E1C]"
              >
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {popularBooks.map((book) => (
                <Link
                  key={book.id || book.slug}
                  to={`/books/${book.slug || book.id}`}
                  className="group block"
                >
                  <BookCover
                    book={book}
                    size="sm"
                    className="w-full transition duration-300 group-hover:-translate-y-1"
                  />
                  <p className="mt-2.5 text-[12px] font-medium leading-[1.3] text-[#1F1E1C] line-clamp-2 group-hover:text-[#DF6C6C]">
                    {book.title}
                  </p>
                  {(book.subtitle || book.author?.penName) ? (
                    <p className="mt-0.5 text-[11px] text-[#8E8980] line-clamp-1">
                      {book.subtitle || book.author?.penName}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          </div>

          {/* New Series Collection */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-[20px] font-normal text-[#1F1E1C]">
                New Series Collection
              </h2>
              <Link
                to="/library"
                aria-label="Explore collections"
                className="flex items-center gap-1 text-[#9A958C] hover:text-[#1F1E1C]"
              >
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </Link>
            </div>

            <Link
              to="/library"
              className="mt-4 flex items-center justify-between gap-4 rounded-xl py-2 transition hover:bg-[#ECE7DD]/45"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative flex h-12 w-14 shrink-0 items-center">
                  <div className="w-8 -rotate-6 shadow-md">
                    <BookCover book={series.coverBooks?.[0] || popularBooks[0]} size="sm" />
                  </div>
                  <div className="-ml-4 w-8 rotate-3 shadow-md">
                    <BookCover book={series.coverBooks?.[1] || popularBooks[1]} size="sm" />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#1F1E1C]">
                    {series.name}
                  </p>
                  <p className="text-[12px] italic text-[#5E5B55]">8 chapters each vol</p>
                </div>
              </div>
              <span className="shrink-0 text-[13.5px] font-medium text-[#1F1E1C] tabular-nums">
                {series.volumeCount} vol
              </span>
            </Link>
          </div>
        </div>

        {/* Lower Right: Schedule Reading + Reader Friends */}
        <div className="lg:col-span-6 lg:pl-8 space-y-8">
          {/* Schedule Reading */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-[21px] font-normal text-[#1F1E1C]">
                Schedule Reading
              </h2>
              <div className="flex items-center gap-2 text-[#5E5B55]">
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w - 1)}
                  aria-label="Previous week"
                  className="rounded-full p-1 transition hover:bg-[#ECE7DD] hover:text-[#1F1E1C]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w + 1)}
                  aria-label="Next week"
                  className="rounded-full p-1 transition hover:bg-[#ECE7DD] hover:text-[#1F1E1C]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {scheduleDays.map((item) => {
                const isSelected = selectedDay === item.day;
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => handleSelectDay(item.day)}
                    className={`flex flex-col items-center gap-2 rounded-full py-2.5 transition ${
                      isSelected ? 'bg-[#ECE7DD]' : 'hover:bg-[#ECE7DD]/50'
                    }`}
                  >
                    <span
                      className={`text-[11.5px] ${
                        isSelected ? 'text-[#DF6C6C] font-semibold' : 'text-[#5E5B55]'
                      }`}
                    >
                      {item.day}
                    </span>
                    <span
                      className={`text-[13px] font-medium tabular-nums ${
                        isSelected ? 'text-[#DF6C6C] font-semibold' : 'text-[#1F1E1C]'
                      }`}
                    >
                      {item.num}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reader Friends */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-[21px] font-normal text-[#1F1E1C]">
                Reader Friends
              </h2>
              <Link
                to={user ? '/dashboard' : '/library'}
                aria-label="View reader activity"
                className="flex items-center gap-1 text-[#9A958C] hover:text-[#1F1E1C]"
              >
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </Link>
            </div>

            <div className="relative mt-5 space-y-6 pl-5">
              {/* Vertical timeline line */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-[17px] top-3 border-l border-[#E2DDD4]"
              />

              {friendItems.map((friend) => (
                <div key={friend.id} className="relative flex items-start gap-3.5">
                  <span
                    className={`relative z-10 -ml-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white shadow-sm ${friend.bg}`}
                  >
                    {friend.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium text-[#1F1E1C]">{friend.name}</p>
                    <p className="mt-1 text-[12px] italic leading-[1.5] text-[#5E5B55] line-clamp-2">
                      {friend.quote}
                    </p>
                    {friend.chapter ? (
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="inline-flex items-center gap-1 text-[#DF6C6C]">
                          <Check className="h-3 w-3" />
                          {friend.chapter}
                        </span>
                        <span className="text-[#9A958C]">{friend.time}</span>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
