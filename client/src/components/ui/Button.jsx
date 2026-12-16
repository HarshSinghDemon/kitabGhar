export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  const variants = {
    primary:
      'rounded-full bg-ink text-paper hover:opacity-90 focus:ring-accent shadow-sm',
    accent:
      'rounded-full bg-accent text-white hover:bg-accent-hover focus:ring-accent shadow-sm',
    secondary:
      'rounded-full border border-paper-border bg-surface text-ink hover:bg-paper-subtle focus:ring-accent',
    outline:
      'rounded-full border border-ink/25 bg-transparent text-ink hover:border-accent hover:text-accent',
    ghost:
      'rounded-full bg-transparent text-ink-muted hover:bg-paper-subtle hover:text-ink',
    danger:
      'rounded-full bg-accent text-white hover:bg-accent-hover focus:ring-accent',
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2 text-sm',
    lg: 'px-6 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium transition duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-55 ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
