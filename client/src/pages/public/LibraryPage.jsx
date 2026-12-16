import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookCover from '../../components/ui/BookCover.jsx';
import { fetchBooks, searchBooks } from '../../services/bookService.js';

const FALLBACK_BOOKS = [
  {
    id: 1,
    slug: 'beauty-and-the-beast-disney',
    title: 'Beauty and the Beast:',
    subtitle: 'Disney',
    author: { penName: 'Gabrielle-Suzanne Barbot' },
    category: { name: 'Fantasy' },
    description:
      'A timeless tale of courage, enchantment, and transformation inside an ivy-clad winter castle.',
  },
  {
    id: 2,
    slug: 'fire-and-blood',
    title: 'Fire and Blood - A Game of Thrones series',
    subtitle: '',
    author: { penName: 'George RR Martin' },
    category: { name: 'Fantasy' },
    description:
      '"Fire and Blood" tells the story of the Targaryen dynasty in Westeros, chronicling the conquest of the Seven Kingdoms by House Targaryen. It also covers the Targaryen civil war known as the Dance of the Dragons.',
  },
  {
    id: 3,
    slug: 'the-chronicles-of-narnia',
    title: 'The Chronicles of Narnia',
    subtitle: '',
    author: { penName: 'C.S. Lewis' },
    category: { name: 'Fantasy' },
    description:
      'Through the wardrobe lies a snowbound realm of talking beasts, ancient prophecies, and quiet heroism.',
  },
  {
    id: 4,
    slug: 'deadpool-samurai-marvel',
    title: 'Deadpool Samurai',
    subtitle: 'edition: Marvel',
    author: { penName: 'Sanshiro Kasama' },
    category: { name: 'Graphic Novel' },
    description:
      'A high-energy crossover adventure blending irreverent humor with crisp monochrome and crimson ink work.',
  },
  {
    id: 5,
    slug: 'voyage-beyond-the-heliosphere',
    title: 'Voyage Beyond the Heliosphere',
    subtitle: '',
    author: { penName: 'Prof. Vikram Sarabhai' },
    category: { name: 'Science & Space' },
    description:
      'Deep-space exploration chronicles charting interstellar probes, solar winds, and orbital mechanics.',
  },
];

export function LibraryPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [books, setBooks] = useState(FALLBACK_BOOKS);
  const [totalCount, setTotalCount] = useState(60);
  const [windowStart, setWindowStart] = useState(0);
  const [activeIdx, setActiveIdx] = useState(1);

  useEffect(() => {
    const load = q
      ? searchBooks({ q, limit: 50 })
      : fetchBooks({ limit: 50, status: 'published' });

    load
      .then((res) => {
        const list = res?.items || res?.books || (Array.isArray(res) ? res : []);
        if (list.length > 0) {
          setBooks(list);
          setTotalCount(res?.pagination?.total || list.length);
          setWindowStart(0);
          setActiveIdx(list.length > 1 ? 1 : 0);
        }
      })
      .catch(() => {});
  }, [q]);

  const visibleBooks = [];
  for (let i = 0; i < Math.min(5, books.length); i += 1) {
    visibleBooks.push({
      book: books[(windowStart + i) % books.length],
      slotIdx: i,
      globalIdx: (windowStart + i) % books.length,
    });
  }

  const activeEntry = visibleBooks[activeIdx] || visibleBooks[0];
  const activeBook = activeEntry?.book || books[0];
  const authorName = activeBook?.author?.penName || 'George RR Martin';
  const authorInitial = authorName.slice(0, 1).toUpperCase();
  const synopsis =
    activeBook?.description ||
    activeBook?.summary ||
    '"Fire and Blood" tells the story of the Targaryen dynasty in Westeros, chronicling the conquest of the Seven Kingdoms by House Targaryen.';

  const handlePrev = () => {
    if (activeIdx > 0) {
      setActiveIdx((i) => i - 1);
    } else {
      setWindowStart((s) => (s - 1 + books.length) % books.length);
    }
  };

  const handleNext = () => {
    if (activeIdx < visibleBooks.length - 1) {
      setActiveIdx((i) => i + 1);
    } else {
      setWindowStart((s) => (s + 1) % books.length);
    }
  };

  const currentNumber = String((activeEntry?.globalIdx ?? 0) + 1).padStart(2, '0');
  const totalNumber = String(totalCount).padStart(2, '0');

  return (
    <div className="px-5 pb-10 pt-2 sm:px-10 lg:px-12 flex flex-col justify-between min-h-[calc(100vh-8rem)]">
      <div>
        {/* TOP SPLIT */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="font-editorial text-[44px] font-normal leading-[1.12] tracking-[-0.02em] text-[#1F1E1C]">
              Keep the story going..
            </h1>
            <p className="mt-4 max-w-[420px] text-[13.5px] leading-[1.6] text-[#5E5B55]">
              Don&apos;t let the story end just yet. Continue reading your last book and immerse
              yourself in the world of literature.
            </p>
            <div className="mt-6">
              <Link
                to={`/read/${activeBook?.slug || activeBook?.id || 1}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2A29] px-6 py-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#1F1E1C]"
              >
                Start reading
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:pl-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#3A4A43] text-sm font-medium text-white shadow-sm">
                  {authorInitial}
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold text-[#1F1E1C]">{authorName}</p>
                  <p className="text-[11.5px] text-[#9A958C]">author</p>
                </div>
              </div>
              <Link
                to={activeBook?.author?.id ? `/authors/${activeBook.author.id}` : '/authors'}
                aria-label="Author profile"
                className="flex items-center gap-1 text-[#9A958C] hover:text-[#1F1E1C]"
              >
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </Link>
            </div>

            <p className="mt-4 text-[13px] italic leading-[1.65] text-[#4A4742] line-clamp-4">
              {synopsis}
            </p>
          </div>
        </section>

        {/* CAROUSEL CONTROLS */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous book"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#5E5B55] transition hover:bg-[#ECE7DD] hover:text-[#1F1E1C]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next book"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD6CC] text-[#1F1E1C] transition hover:bg-[#ECE7DD]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* 5-BOOK CAROUSEL ROW */}
        <section className="mt-6 grid grid-cols-2 items-end gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-7 pt-4">
          {visibleBooks.map(({ book, slotIdx }) => {
            const isActive = slotIdx === activeIdx;
            return (
              <div
                key={`${book.id || book.slug}-${slotIdx}`}
                className={`group flex flex-col transition-all duration-300 ${
                  isActive ? 'z-10' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveIdx(slotIdx)}
                  className={`text-left transition-all duration-300 focus:outline-none ${
                    isActive
                      ? 'scale-[1.18] -translate-y-4 drop-shadow-2xl'
                      : 'hover:-translate-y-1.5 opacity-95 hover:opacity-100'
                  }`}
                >
                  <BookCover
                    book={book}
                    size={isActive ? 'lg' : 'md'}
                    className={`w-full ${isActive ? 'shadow-book-lg' : ''}`}
                  />
                </button>
                <Link
                  to={`/books/${book.slug || book.id}`}
                  className={`mt-4 block text-[13px] leading-[1.35] text-[#1F1E1C] transition hover:text-[#DF6C6C] ${
                    isActive ? 'font-semibold pt-2' : 'font-medium'
                  }`}
                >
                  <span className="line-clamp-2">{book.title}</span>
                  {book.subtitle ? (
                    <span className="mt-0.5 block text-[12px] italic font-normal text-[#5E5B55]">
                      {book.subtitle}
                    </span>
                  ) : null}
                </Link>
              </div>
            );
          })}
        </section>
      </div>

      {/* BOTTOM BAR */}
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E0D6]/70 pt-5 text-[12.5px]">
        <div className="flex items-center gap-2 text-[#5E5B55]">
          <Info className="h-4 w-4 shrink-0 text-[#5E5B55]" strokeWidth={1.7} />
          <p>
            Got chance to check out the{' '}
            <Link to="/explore" className="underline decoration-[#DF6C6C] text-[#DF6C6C] hover:opacity-80">
              new collection
            </Link>{' '}
            of Harry Potter? It&apos;s a must-read for any fan of the series, don&apos;t miss out!
          </p>
        </div>

        <p className="text-[13.5px] tabular-nums">
          <span className="font-medium text-[#DF6C6C]">{currentNumber}</span>{' '}
          <span className="text-[#5E5B55]">/ {totalNumber} books</span>
        </p>
      </footer>
    </div>
  );
}

export default LibraryPage;
