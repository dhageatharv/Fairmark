import React, { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'tint' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      variant = 'surface',
      padding = 'md',
      className = '',
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      surface: 'bg-white border border-brand-border shadow-card',
      tint: 'bg-surface-tint border border-brand-border shadow-xs',
      outline: 'bg-transparent border border-brand-border',
    }[variant];

    const paddingStyles = {
      none: '',
      sm: 'p-3 sm:p-4',
      md: 'p-4 sm:p-5',
      lg: 'p-6 sm:p-8',
    }[padding];

    return (
      <div
        ref={ref}
        className={`rounded-2xl transition-shadow ${variantStyles} ${paddingStyles} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
