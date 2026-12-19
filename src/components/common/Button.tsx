import React, { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      className = '',
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      primary:
        'bg-primary-cta text-brand-ink font-semibold border border-brand-ink rounded-full hover:bg-primary-cta-hover active:bg-primary-cta-active shadow-btn active:translate-y-0.5',
      secondary:
        'bg-white text-brand-ink font-medium border border-brand-border rounded-full hover:bg-surface-tint hover:border-brand-border-strong',
      outline:
        'bg-transparent text-brand-ink font-medium border border-brand-ink rounded-full hover:bg-surface-tint',
      destructive:
        'bg-status-danger-bg text-status-danger font-medium border border-status-danger-border rounded-full hover:bg-status-danger-bg/80 hover:border-status-danger',
      ghost:
        'bg-transparent text-brand-muted hover:text-brand-ink font-medium rounded-full hover:bg-surface-tint',
    }[variant];

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-xs sm:text-sm',
      lg: 'px-5 py-2.5 text-sm sm:text-base',
    }[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 ${
          fullWidth ? 'w-full' : ''
        } ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
