import { AlertCircle, Inbox, RotateCw } from 'lucide-react';
import { normalizeApiError } from '@/lib/api-error';

export function DashboardTableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5" role="status" aria-label="Loading section data">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}

export function DashboardSectionError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message = normalizeApiError(error).message;

  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5 text-sm text-rose-700">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  );
}

export function DashboardEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-900">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
    </div>
  );
}