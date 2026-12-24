// src/features/auth/components/LoadingIndicator.tsx
import { Loader2 } from 'lucide-react';

interface LoadingIndicatorProps {
  label?: string;
  className?: string;
}

export function LoadingIndicator({ label = 'Loading...', className = '' }: LoadingIndicatorProps) {
  return (
    <div className={`inline-flex items-center gap-2 text-sm text-slate-600 ${className}`} role="status">
      <Loader2 className="h-4 w-4 animate-spin text-slate-700" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}