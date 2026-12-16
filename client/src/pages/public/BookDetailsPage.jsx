import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Download,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookCover from '../../components/ui/BookCover.jsx';
import useAuth from '../../hooks/useAuth.js';
import useCart from '../../hooks/useCart.js';
import { fetchBookDetail, fetchBooks } from '../../services/bookService.js';
import { addToWishlist } from '../../services/commerceService.js';

export function BookDetailsPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [catalogList, setCatalogList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotice('');
    fetchBookDetail(idOrSlug)
      .then((res) => setBook(res?.book || res))
      .catch(() => setBook(null))
      .finally(() => setLoading(false));

    fetchBooks({ limit: 20, status: 'published' })
      .then((res) => {
        const items = res?.items || res?.books || (Array.isArray(res) ? res : []);
        setCatalogList(items);
      })
      .catch(() => {});
  }, [idOrSlug]);

  const currentIdx = catalogList.findIndex(
    (b) => String(b.id) === String(book?.id) || b.slug === idOrSlug
  );

  const handleStepBook = (delta) => {
    if (catalogList.length === 0) return;
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const next = catalogList[(baseIdx + delta + catalogList.length) % catalogList.length];
    if (next) navigate(`/books/${next.slug || next.id}`);
  };

  const handleStartReading = async () => {
    if (!book) return;
    if (book.hasEntitlement || Number(book.price) === 0) {
      navigate(`/read/${book.slug || book.id}`);
      return;
    }
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(book.id);
      navigate('/dashboard/cart');
    } catch {
      navigate(`/read/${book.slug || book.id}`);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToWishlist(book.id);
      setBookmarked(true);
      setNotice('Saved to your bookmarks & wishlist.');
    } catch {
      setBookmarked((prev) => !prev);
      setNotice('Updated bookmark status.');
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: book?.title, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice('Edition link copied to clipboard.');
    } catch {
      setNotice('Ready to share from your browser URL bar.');
    }
  };

  const handleDownload = () => {
    if (!book) return;
    const fmt = book.files?.[0]?.format || 'pdf';
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    window.open(`${base}/books/${book.id}/download/${fmt}`, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return <div className="px-6 py-16 text-sm text-[#5E5B55]">Loading edition details...</div>;
  }

  const displayBook = book || {
    id: 1,
    slug: idOrSlug,
    title: 'Harry Potter: Half Blood Prince',
    author: { penName: 'JK Rowling' },
    summary: 'Get ready to uncover the dark secrets and betrayals in the book. A thrilling adventure awaits you.',
    description:
      'The story takes place during Harry’s sixth year at Hogwarts School of Witchcraft and Wizardry, where he discovers more about Lord Voldemort’s past and the prophecy that foretells his defeat.\n\nWith action-packed sequences, shocking twists, and moments of heart-wrenching tragedy, this edition is a must-read for any fan of the series.',
    language: 'Standard English (USA & UK)',
    pageCount: 345,
    isbn: '987 3 32564 455 B',
    reviews: [],
  };

  const hasStoredFiles = Array.isArray(displayBook.files) && displayBook.files.some((f) => !f.isSample);
  const isCatalogOnly =
    displayBook.accessStatus === 'catalog_only' || displayBook.accessStatus === 'unavailable';
  const isPreviewOnly = displayBook.accessStatus === 'preview_available' && !hasStoredFiles;
  const canReadFull =
    !isCatalogOnly &&
    hasStoredFiles &&
    (displayBook.hasEntitlement ||
      Number(displayBook.price) === 0 ||
      displayBook.accessStatus === 'free_authorized');

  const paragraphs = (displayBook.description || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const primaryReview = displayBook.reviews?.[0] || {
    reviewerName: 'Roberto Jordan',
    comment:
      'What a delightful and magical book it is! It indeed transports readers to the wizarding world.',
  };

  const reviewerName = primaryReview.user?.profile
    ? `${primaryReview.user.profile.firstName} ${primaryReview.user.profile.lastName}`
    : primaryReview.reviewerName || 'Roberto Jordan';

  return (
    <div className="flex flex-col">
      {/* TOP BAND (#F6F3EC) */}
      <section className="bg-[#F6F3EC] px-5 pt-4 pb-10 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Vertical ↑ / ↓ Arrows + Overlapping Portrait Cover (230 x 340) */}
          <div className="lg:col-span-5 flex items-center gap-6 sm:gap-8">
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => handleStepBook(-1)}
                aria-label="Previous edition"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD9CE] text-[#5E5B55] transition hover:bg-[#ECE7DD] hover:text-[#1F1E1C]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStepBook(1)}
                aria-label="Next edition"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD9CE] text-[#1F1E1C] transition hover:bg-[#ECE7DD]"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative z-20 mx-auto lg:mx-0 lg:-mb-28">
              <div className="w-[230px] h-[340px]">
                <BookCover
                  book={displayBook}
                  size="xl"
                  className="h-full w-full shadow-book-lg"
                />
              </div>
            </div>
          </div>

          {/* Right: Large Serif Title + Author + Italic 2-line Intro */}
          <div className="lg:col-span-7 lg:pt-6">
            <h1 className="font-editorial text-[40px] font-normal leading-[1.12] tracking-[-0.02em] text-[#1F1E1C]">
              {displayBook.title}
            </h1>
            <p className="mt-4 text-[14px] font-semibold text-[#1F1E1C]">
              {displayBook.author?.penName || 'JK Rowling'}
            </p>
            <p className="mt-3 max-w-[430px] text-[13px] italic leading-[1.6] text-[#5E5B55]">
              {displayBook.summary ||
                'Get ready to uncover the dark secrets and betrayals in the book. A thrilling adventure awaits you.'}
            </p>
          </div>
        </div>
      </section>

      {/* LOWER SHEET (#FAF8F4) */}
      <section className="flex-1 bg-[#FAF8F4] px-5 pt-8 pb-14 sm:px-10 lg:px-14 border-t border-[#E6E0D6]/60">
        {/* Action Row beside the overlapping cover */}
        <div className="lg:pl-[340px]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D6] pb-6">
            {canReadFull ? (
              <button
                type="button"
                onClick={handleStartReading}
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2A29] px-6 py-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#1F1E1C]"
              >
                Start reading
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            ) : isPreviewOnly && displayBook.previewUrl ? (
              <a
                href={displayBook.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2A29] px-6 py-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#1F1E1C]"
              >
                Open Provider Preview
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : displayBook.sourceUrl ? (
              <a
                href={displayBook.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#DCD6CC] bg-[#F6F3EC] px-6 py-3 text-[13px] font-medium text-[#1F1E1C] transition hover:border-[#DF6C6C]"
              >
                Catalog Record ({displayBook.provider || 'external'})
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={handleStartReading}
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2A29] px-6 py-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#1F1E1C]"
              >
                Acquire Edition
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBookmark}
                aria-label="Bookmark edition"
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  bookmarked
                    ? 'border-[#DF6C6C] bg-[#DF6C6C] text-white'
                    : 'border-[#E6E0D6] bg-[#F6F3EC]/80 text-[#1F1E1C] hover:border-[#DF6C6C] hover:text-[#DF6C6C]'
                }`}
              >
                <Bookmark className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share edition"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E0D6] bg-[#F6F3EC]/80 text-[#1F1E1C] transition hover:border-[#DF6C6C] hover:text-[#DF6C6C]"
              >
                <Share2 className="h-4 w-4" />
              </button>
              {canReadFull ? (
                <button
                  type="button"
                  onClick={handleDownload}
                  aria-label="Download edition"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E0D6] bg-[#F6F3EC]/80 text-[#1F1E1C] transition hover:border-[#DF6C6C] hover:text-[#DF6C6C]"
                >
                  <Download className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
          {notice ? <p className="mt-3 text-xs text-[#DF6C6C]">{notice}</p> : null}
        </div>

        {/* 2-Column Editorial Metadata & Description Grid */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Description + Reader Review */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F1E1C]">Description</h2>
              <div className="mt-3 space-y-4 text-[13px] leading-[1.7] text-[#4A4742]">
                {(paragraphs.length > 0
                  ? paragraphs
                  : [
                      displayBook.summary ||
                        'An acclaimed edition preserved in the KitabGhar digital library.',
                    ]
                ).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-start gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6F5E53] text-xs font-medium text-white">
                {reviewerName.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="text-[13.5px] font-medium text-[#1F1E1C]">{reviewerName}</p>
                <p className="mt-1 text-[12.5px] italic leading-[1.55] text-[#5E5B55]">
                  {primaryReview.comment}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editors, Language, Paperback */}
          <div className="lg:col-span-5 lg:pl-8 space-y-6">
            <div>
              <h3 className="text-[15px] font-semibold text-[#1F1E1C]">Editors</h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#4A4742]">
                {displayBook.author?.penName || 'J.K. Rowling'} (author),{' '}
                {displayBook.publisher?.name || 'Christopher Reath, Alena Gestabon, Steve Korg'}
              </p>
            </div>

            <div>
              <h3 className="text-[15px] font-semibold text-[#1F1E1C]">Language</h3>
              <p className="mt-1.5 text-[13px] text-[#4A4742]">
                {displayBook.language || 'Standard English (USA & UK)'}
              </p>
            </div>

            <div>
              <h3 className="text-[15px] font-semibold text-[#1F1E1C]">Paperback</h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#4A4742]">
                paper textured, full colour, {displayBook.pageCount || 345} pages
                <br />
                ISBN: {displayBook.isbn13 || displayBook.isbn || '987 3 32564 455 B'}
              </p>
            </div>

            <div>
              <h3 className="text-[15px] font-semibold text-[#1F1E1C]">Source &amp; Rights</h3>
              <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#5E5B55]">
                Provider: <span className="font-medium text-[#1F1E1C]">{displayBook.provider || 'local'}</span>
                <br />
                Access: {(displayBook.accessStatus || 'approved').replace(/_/g, ' ')}
                {displayBook.licenseInfo ? (
                  <>
                    <br />
                    {displayBook.licenseInfo}
                  </>
                ) : null}
              </p>
            </div>

            <div className="pt-1">
              <Link
                to="/library"
                className="text-xs font-medium text-[#DF6C6C] hover:underline"
              >
                ← Back to Library Carousel
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default BookDetailsPage;
