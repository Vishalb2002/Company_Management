// src/features/auth/components/FormField.tsx
import type { ReactNode } from 'react';

type FormFieldError = string | { message?: unknown };

interface FormFieldProps {
  id: string;
  label: string;
  error?: FormFieldError;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function FormField({ id, label, error, hint, required, children }: FormFieldProps) {
  const errorMessage =
    typeof error === 'string'
      ? error
      : typeof error?.message === 'string'
        ? error.message
        : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-slate-800">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>
      {children}
      {errorMessage && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
