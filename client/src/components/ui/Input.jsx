export function Input({ label, error, helper, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        className={`w-full rounded-xl border border-paper-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 ${
          error ? 'border-accent focus:border-accent' : ''
        } ${className}`}
        {...props}
      />
      {error ? <p className="text-xs text-accent">{error}</p> : null}
      {!error && helper ? <p className="text-xs text-ink-muted">{helper}</p> : null}
    </div>
  );
}

export default Input;
