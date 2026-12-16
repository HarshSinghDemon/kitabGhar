import { useState } from 'react';

function resolveTemplate(book, title = '') {
  const haystack = `${title} ${book?.genre || ''} ${book?.category?.slug || ''} ${book?.category?.name || ''}`.toLowerCase();

  if (/computer|software|javascript|mysql|database|academic|engineering/.test(haystack)) {
    return {
      kind: 'technical',
      bg: 'bg-[#1D242B]',
      band: 'bg-[#2C3640]',
      accent: '#DF6C6C',
      text: 'text-[#F4F2EA]',
      label: book?.category?.name || 'Technical Monograph',
    };
  }
  if (/science|space|cosmos|heliosphere|time machine|war of the worlds|astrophysics/.test(haystack)) {
    return {
      kind: 'celestial',
      bg: 'bg-[#132238]',
      band: 'bg-[#1D3557]',
      accent: '#E9C46A',
      text: 'text-[#F6F3EC]',
      label: book?.category?.name || 'Science & Space',
    };
  }
  if (/history|philosophy|meditations|art of war|odyssey|silk road/.test(haystack)) {
    return {
      kind: 'archival',
      bg: 'bg-[#462B25]',
      band: 'bg-[#5C3A32]',
      accent: '#E2C9A6',
      text: 'text-[#FAF8F4]',
      label: book?.category?.name || 'History & Philosophy',
    };
  }
  if (/dracula|sherlock|frankenstein|dorian|mystery|gothic/.test(haystack)) {
    return {
      kind: 'noir',
      bg: 'bg-[#19161B]',
      band: 'bg-[#2A232D]',
      accent: '#DF6C6C',
      text: 'text-[#FAF8F4]',
      label: book?.genre || 'Gothic & Mystery',
    };
  }
  if (/fantasy|harry potter|ice and fire|fire & blood|narnia|wise man|beasts|thrones/.test(haystack)) {
    return {
      kind: 'folio',
      bg: 'bg-[#183028]',
      band: 'bg-[#234338]',
      accent: '#D8B76A',
      text: 'text-[#FAF8F4]',
      label: book?.category?.name || 'Collector Fantasy',
    };
  }
  return {
    kind: 'triband',
    bg: 'bg-[#FAF8F4]',
    band: 'bg-[#C85A4A]',
    accent: '#252522',
    text: 'text-[#1F1E1C]',
    label: book?.category?.name || 'Classic Literature',
  };
}

function TemplateArtwork({ template }) {
  if (template.kind === 'celestial') {
    return (
      <svg viewBox="0 0 120 80" className="w-20 h-14 opacity-85" fill="none">
        <circle cx="60" cy="40" r="24" stroke={template.accent} strokeWidth="1.2" strokeDasharray="3 3" />
        <ellipse cx="60" cy="40" rx="44" ry="14" stroke={template.accent} strokeWidth="1" opacity="0.7" />
        <circle cx="60" cy="40" r="6" fill={template.accent} opacity="0.85" />
      </svg>
    );
  }
  if (template.kind === 'technical') {
    return (
      <svg viewBox="0 0 120 60" className="w-20 h-10 opacity-75" fill="none">
        <rect x="10" y="10" width="100" height="40" stroke={template.accent} strokeWidth="1.2" />
        <line x1="10" y1="24" x2="110" y2="24" stroke="#9CAC9A" strokeWidth="1" opacity="0.6" />
        <line x1="45" y1="10" x2="45" y2="50" stroke="#9CAC9A" strokeWidth="1" opacity="0.6" />
      </svg>
    );
  }
  if (template.kind === 'folio') {
    return (
      <svg viewBox="0 0 100 60" className="w-16 h-10 opacity-85" fill="none">
        <circle cx="50" cy="30" r="18" stroke={template.accent} strokeWidth="1.2" />
        <path d="M50 14 L56 30 L50 46 L44 30 Z" fill={template.accent} fillOpacity="0.45" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 24" className="w-16 h-4 opacity-70" fill="none">
      <line x1="10" y1="12" x2="90" y2="12" stroke={template.accent} strokeWidth="1.2" />
      <circle cx="50" cy="12" r="3.5" fill={template.accent} />
    </svg>
  );
}

export function BookCover({
  book,
  src,
  title,
  author,
  size = 'md',
  className = 'aspect-[2/3] w-full',
}) {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = src || book?.coverImageUrl || book?.coverUrl || null;
  const resolvedTitle = title || book?.title || 'Untitled Edition';
  const resolvedAuthor =
    author || book?.author?.penName || book?.authorName || '';
  const tpl = resolveTemplate(book, resolvedTitle);

  const shadowClass =
    size === 'lg' || size === 'xl'
      ? 'shadow-[0_22px_40px_-10px_rgba(0,0,0,0.38)]'
      : 'shadow-[0_14px_24px_-8px_rgba(0,0,0,0.3)]';

  if (resolvedSrc && !failed) {
    return (
      <div
        className={`book-cover-physical aspect-[2/3] overflow-hidden rounded-none bg-[#23201D] transition-transform duration-300 ${shadowClass} ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={`${resolvedTitle} cover`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  if (tpl.kind === 'triband') {
    return (
      <div
        className={`book-cover-physical aspect-[2/3] flex flex-col justify-between overflow-hidden rounded-none border border-[#D8D0C2] bg-[#FAF8F4] text-[#1F1E1C] ${shadowClass} ${className}`}
      >
        <div className="bg-[#C85A4A] px-3 py-2 text-[8px] font-medium uppercase tracking-[0.2em] text-white">
          {tpl.label}
        </div>
        <div className="px-4 py-3 text-center space-y-2">
          <p className="font-editorial text-[15px] font-medium leading-[1.15] line-clamp-3">
            {resolvedTitle}
          </p>
          {resolvedAuthor ? (
            <p className="text-[10px] italic text-[#5E5B55] truncate">{resolvedAuthor}</p>
          ) : null}
        </div>
        <div className="bg-[#2B2A29] px-3 py-2 text-center text-[8px] uppercase tracking-[0.22em] text-[#FAF8F4]">
          KitabGhar Classics
        </div>
      </div>
    );
  }

  return (
    <div
      className={`book-cover-physical aspect-[2/3] flex flex-col justify-between overflow-hidden rounded-none ${tpl.bg} ${tpl.text} p-3.5 ${shadowClass} ${className}`}
    >
      <div className="border border-current/20 flex-1 flex flex-col justify-between p-2.5">
        <div className="text-[7.5px] uppercase tracking-[0.2em] opacity-75 truncate">
          {tpl.label}
        </div>

        <div className="my-auto flex flex-col items-center text-center gap-2">
          <TemplateArtwork template={tpl} />
          <p className="font-editorial text-[14.5px] font-medium leading-[1.15] tracking-tight line-clamp-3">
            {resolvedTitle}
          </p>
        </div>

        <div className="border-t border-current/15 pt-1.5 text-center text-[8.5px] opacity-80 truncate">
          {resolvedAuthor || 'KitabGhar Edition'}
        </div>
      </div>
    </div>
  );
}

export default BookCover;
