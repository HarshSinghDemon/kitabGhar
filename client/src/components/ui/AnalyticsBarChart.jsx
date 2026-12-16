export function AnalyticsBarChart({ title, items = [], valueSuffix = '' }) {
  const maxVal = Math.max(1, ...items.map((i) => Number(i.value || 0)));

  return (
    <div className="rounded-2xl border border-paper-border bg-surface p-5 shadow-card">
      <h3 className="font-editorial text-lg font-semibold text-ink">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">No recorded data available yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item, idx) => {
            const val = Number(item.value || 0);
            const pct = Math.max(4, Math.round((val / maxVal) * 100));
            return (
              <div key={`${item.label}-${idx}`} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate font-medium text-ink">{item.label}</span>
                  <span className="font-semibold tabular-nums text-accent">
                    {val}
                    {valueSuffix}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-paper-subtle">
                  <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AnalyticsBarChart;
