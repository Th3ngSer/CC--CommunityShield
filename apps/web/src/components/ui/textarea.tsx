import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', id, rows = 4, ...props }: TextareaProps) {
  return (
    <div className="w-full space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <textarea
        id={id}
        rows={rows}
        className={`
          w-full rounded-lg border bg-white px-3 py-2
          text-sm text-slate-900 placeholder:text-slate-400
          outline-none transition-colors
          focus:border-blue-500 focus:ring-2 focus:ring-blue-100
          disabled:cursor-not-allowed disabled:bg-slate-100
          ${error ? 'border-red-500' : 'border-slate-300'}
          ${className}
        `}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        {...props}
      />

      {error && (
        <p id={id ? `${id}-error` : undefined} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
