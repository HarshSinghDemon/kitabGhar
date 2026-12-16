export function StatusBadge({ status, label }) {
  const styles = {
    ok: 'bg-sage-soft text-ink border-sage/50',
    connected: 'bg-sage-soft text-ink border-sage/50',
    degraded: 'bg-paper-subtle text-ink border-paper-border',
    disconnected: 'bg-accent-soft text-accent border-accent/40',
    pending: 'bg-paper-subtle text-ink-muted border-paper-border',
  };

  const badgeStyle = styles[status] || styles.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label || status}
    </span>
  );
}

export default StatusBadge;
