import { Star } from 'lucide-react';

export function StarRating({ rating = 0, reviewCount = null, size = 'sm' }) {
  const num = Number(rating || 0);
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 text-accent">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${star <= Math.round(num) ? 'fill-current text-accent' : 'text-paper-border'}`}
          />
        ))}
      </div>
      <span className="text-xs font-medium tabular-nums text-ink">{num.toFixed(1)}</span>
      {reviewCount !== null ? (
        <span className="text-xs tabular-nums text-ink-muted">({reviewCount})</span>
      ) : null}
    </div>
  );
}

export default StarRating;
