import type { LabelHTMLAttributes, ReactNode } from 'react';

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  children: ReactNode;
}

export function Label({ required = false, children, className = '', ...props }: LabelProps) {
  return (
    <label className={`mb-1 block text-sm font-medium text-slate-700 ${className}`} {...props}>
      {children}

      {required && (
        <span className="ml-1 text-red-500" aria-label="required">
          *
        </span>
      )}
    </label>
  );
}
