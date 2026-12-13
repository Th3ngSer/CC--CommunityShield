import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export function Input({ error, className = '', id, ...props }: InputProps) {
  return (
    <div className="w-full">
      <input
        id={id}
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
        <p id={id ? `${id}-error` : undefined} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
