export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-paper-subtle text-ink-muted border-paper-border',
    plum: 'bg-accent-soft text-accent border-accent/30',
    accent: 'bg-accent-soft text-accent border-accent/30',
    success: 'bg-sage-soft text-ink border-sage/50',
    warning: 'bg-paper-subtle text-ink border-paper-border',
    danger: 'bg-accent text-white border-accent',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        tones[tone] || tones.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
