export function Select({ label, error, children, className = '', id, ...props }) {
  const selectId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        className={`w-full rounded-xl border border-paper-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-xs text-accent">{error}</p> : null}
    </div>
  );
}

export default Select;
