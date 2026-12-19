interface StatusBadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'xs';
}

export function StatusBadge({
  label,
  variant = 'neutral',
  size = 'xs',
}: StatusBadgeProps) {
  const variantStyles = {
    success: 'bg-status-success-bg text-status-success border-status-success-border',
    warning: 'bg-status-warning-bg text-status-warning border-status-warning-border',
    danger: 'bg-status-danger-bg text-status-danger border-status-danger-border',
    info: 'bg-status-info-bg text-status-info border-status-info-border',
    neutral: 'bg-surface-tint text-brand-muted border-brand-border',
  }[variant];

  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5',
    xs: 'text-[11px] px-2 py-0.5',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold border shrink-0 transition-colors ${variantStyles} ${sizeStyles}`}
    >
      {label}
    </span>
  );
}
