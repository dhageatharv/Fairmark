import React, { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, required, id, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-semibold text-brand-ink">
            {label} {required && <span className="text-status-danger">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={`w-full px-3.5 py-2 text-xs sm:text-sm bg-white border rounded-xl text-brand-ink placeholder:text-brand-muted/50 transition-all focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-primary-cta/40 disabled:bg-surface-tint disabled:text-brand-muted/60 disabled:cursor-not-allowed ${
            error
              ? 'border-status-danger focus:border-status-danger focus:ring-status-danger/20'
              : 'border-brand-border'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-status-danger">{error}</p>}
        {helperText && !error && <p className="text-[11px] text-brand-muted">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, required, id, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={id} className="block text-xs font-semibold text-brand-ink">
            {label} {required && <span className="text-status-danger">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={`w-full px-3.5 py-2 text-xs sm:text-sm bg-white border rounded-xl text-brand-ink placeholder:text-brand-muted/50 transition-all focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-primary-cta/40 disabled:bg-surface-tint disabled:text-brand-muted/60 disabled:cursor-not-allowed ${
            error
              ? 'border-status-danger focus:border-status-danger focus:ring-status-danger/20'
              : 'border-brand-border'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-status-danger">{error}</p>}
        {helperText && !error && <p className="text-[11px] text-brand-muted">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
