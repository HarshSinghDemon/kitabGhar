export function Card({ children, className = '', padding = 'p-6' }) {
  return (
    <div
      className={`rounded-2xl border border-paper-border bg-surface shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;
