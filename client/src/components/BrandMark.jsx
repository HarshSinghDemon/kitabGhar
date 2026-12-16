/**
 * Minimalist single-line KitabGhar reader mark echoing an open folio / hand gesture.
 */
export function BrandMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6.5 18.5c0-4.2 1.8-9.5 3.6-9.5 1.4 0 .9 4.5.9 7 0-3.2 1.3-9 3.1-9s1.6 4.7 1.4 8.2c.6-3.1 2-8.2 3.7-7.7 1.5.5.4 5.7-.3 9.2 1.5-2.1 4.2-4.6 5.5-3.4 1.3 1.2-1.8 5.2-4.4 7.7-2.6 2.5-6.1 4-9.5 3-2.5-.8-4-2.8-4-5.5Z" />
      <path d="M10.5 23.2c1.8.8 3.9.6 5.5-.5" />
    </svg>
  );
}

export default BrandMark;
