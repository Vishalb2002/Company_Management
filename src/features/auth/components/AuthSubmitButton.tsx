// src/features/auth/components/AuthSubmitButton.tsx
import type { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

interface AuthSubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
}

export function AuthSubmitButton({
  loading = false,
  loadingText = 'Please wait...',
  disabled,
  children,
  className = '',
  ...props
}: AuthSubmitButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:bg-slate-400 ${className}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{loading ? loadingText : children}</span>
    </button>
  );
}