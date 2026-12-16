import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import BookCover from './ui/BookCover.jsx';

/**
 * Reusable 3D DOM/CSS Open Hardback Book Hero.
 * Dynamically reflects the active featured book's title, author, cover artwork,
 * reading position, and authorized preview status without WebGL overhead.
 */
export function OpenBookHero({
  book,
  currentPage = 154,
  totalPages = 300,
  canReadDirectly = false,
  startReadingTo = '/library',
  welcomeName = 'Harvey',
  welcomeNote = "Wow! you've delved deep into the wizarding world's secrets. Pick up where you left off or explore newly cataloged editions.",
}) {
  const title = book?.title || 'The Chamber of Secrets';
  const author = book?.author?.penName || 'J.K. Rowling';
  const pages = totalPages || book?.pageCount || 300;
  const synopsis =
    book?.summary ||
    book?.description ||
    'An editorial digital edition formatted for distraction-free reading and synchronized progress.';

  const isPreviewPermitted =
    canReadDirectly ||
    ['free_authorized', 'approved', 'purchased', 'subscription', 'preview_available'].includes(
      book?.accessStatus
    );

  const leftExcerpt = isPreviewPermitted && book?.summary
    ? book.summary
    : 'This collector edition is cataloged in KitabGhar. Authorized full-text and sample previews open directly in the distraction-free reader.';

  return (
    <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
      {/* LEFT: Personal Welcome & Continue Reading CTA */}
      <div className="lg:col-span-4">
        <h1 className="font-editorial text-[44px] font-normal leading-[1.12] tracking-[-0.02em] text-[#1F1E1C]">
          Happy reading,
          <br />
          {welcomeName}
        </h1>
        <p className="mt-4 max-w-[360px] text-[13.5px] leading-[1.6] text-[#5E5B55]">
          {welcomeNote}
        </p>
        <div className="mt-6">
          <Link
            to={startReadingTo}
            className="inline-flex items-center gap-2 rounded-full bg-[#2B2A29] px-6 py-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#1F1E1C]"
          >
            Start reading
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* CENTER: Realistic 3D Hardback Open Book Spread */}
      <div className="lg:col-span-5 flex justify-center py-2">
        <div
          className="group relative mx-auto w-full max-w-[356px] select-none"
          style={{ perspective: '1400px' }}
        >
          {/* Ambient soft desk shadow */}
          <div
            aria-hidden="true"
            className="absolute inset-x-4 -bottom-3 h-8 rounded-full bg-[#1C1812]/25 blur-xl"
          />

          {/* Hardback outer cloth board & layered page thickness */}
          <div className="relative rounded-[6px] bg-[#A7BEB3] p-[6px] shadow-[0_24px_42px_-12px_rgba(28,24,18,0.28)] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:transform-none">
            {/* Layered page-edge stacks left & right */}
            <div
              aria-hidden="true"
              className="absolute left-[4px] inset-y-[7px] w-[5px] rounded-l-[2px] border-r border-[#CFC8B9] bg-[repeating-linear-gradient(90deg,#ECE6D9_0px,#DFD8C8_1px,#F5F1E8_2px)]"
            />
            <div
              aria-hidden="true"
              className="absolute right-[4px] inset-y-[7px] w-[5px] rounded-r-[2px] border-l border-[#CFC8B9] bg-[repeating-linear-gradient(90deg,#F5F1E8_0px,#DFD8C8_1px,#ECE6D9_2px)]"
            />

            {/* Two Curved Open Pages */}
            <div className="relative grid grid-cols-2 overflow-hidden rounded-[3px] bg-[#FAF7F0]">
              {/* Left Typographic Page */}
              <div
                className="relative min-h-[218px] border-r border-[#DDD6C6] px-4 py-4 pr-3.5 bg-[linear-gradient(90deg,#EBE4D5_0%,#FAF7F0_16%,#FAF7F0_82%,#E7DFCE_100%)]"
                style={{ transform: 'rotateY(3deg)', transformOrigin: 'right center' }}
              >
                <p className="text-center text-[7px] uppercase tracking-[0.2em] text-[#9A958C]">
                  {book?.category?.name || 'Featured Edition'}
                </p>
                <p className="mt-2 font-editorial text-[11px] font-medium leading-tight text-[#1F1E1C] line-clamp-2">
                  {title}
                </p>
                <div className="mt-2 space-y-1.5 font-reading text-[7.5px] leading-[1.55] text-[#4A4742]">
                  <p className="line-clamp-5">{leftExcerpt}</p>
                  <p className="text-[#77736D] italic line-clamp-2">— {author}</p>
                </div>
                <p className="mt-3 text-[7px] tabular-nums text-[#9A958C]">
                  p. {currentPage}
                </p>
                {/* Inner Spine Gutter Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#2B241B]/20 via-[#2B241B]/5 to-transparent"
                />
              </div>

              {/* Right Artwork / Cover Plate Page */}
              <div
                className="relative min-h-[218px] p-3 pl-3.5 bg-[linear-gradient(270deg,#EBE4D5_0%,#FAF7F0_16%,#FAF7F0_82%,#E4DBC9_100%)] flex flex-col justify-between"
                style={{ transform: 'rotateY(-3deg)', transformOrigin: 'left center' }}
              >
                <div className="relative mx-auto w-full max-w-[118px] overflow-hidden rounded-[2px] shadow-md">
                  <BookCover book={book} size="sm" className="w-full" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[7px] text-[#77736D]">
                  <span className="truncate max-w-[90px]">{book?.language || 'English'}</span>
                  <span className="tabular-nums text-[#DF6C6C] font-medium">
                    {Math.min(100, Math.round((currentPage / Math.max(1, pages)) * 100))}%
                  </span>
                </div>
                {/* Inner Spine Gutter Highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#2B241B]/18 via-white/30 to-transparent"
                />
              </div>

              {/* Center Binding Crease */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-[#2B241B]/25 via-[#FAF7F0]/50 to-[#2B241B]/25"
              />
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: Featured Book Metadata, Progress & Quick Link */}
      <div className="lg:col-span-3 lg:pl-2">
        <h2 className="font-editorial text-[24px] font-normal leading-[1.2] text-[#1F1E1C]">
          {title}
        </h2>
        <p className="mt-2.5 text-[13px] font-medium tabular-nums">
          <span className="font-semibold text-[#DF6C6C]">{currentPage}</span>{' '}
          <span className="text-[#5E5B55]">/ {pages} pages</span>
        </p>
        <p className="mt-3 text-[12.5px] leading-[1.6] text-[#5E5B55] line-clamp-3">
          {synopsis}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <Link
            to={`/books/${book?.slug || book?.id || 1}`}
            className="text-[12px] font-medium text-[#DF6C6C] hover:underline"
          >
            Edition details →
          </Link>
          <p className="text-[12px] text-[#1F1E1C]">- {author}</p>
        </div>
      </div>
    </section>
  );
}

export default OpenBookHero;
