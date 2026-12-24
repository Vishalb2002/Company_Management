// src/features/auth/components/AuthErrorMessage.tsx
import { AlertCircle } from 'lucide-react';

interface AuthErrorMessageProps {
  message?: string | null;
}

export function AuthErrorMessage({ message }: AuthErrorMessageProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}