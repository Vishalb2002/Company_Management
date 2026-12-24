import type { LucideIcon } from 'lucide-react';

interface DashboardStatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accentClassName?: string;
  comparisonText?: string;
  isLoading?: boolean;
}

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  accentClassName = 'bg-indigo-50 text-indigo-600',
  comparisonText,
  isLoading = false,
}: DashboardStatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">
            {label}
          </p>
          {isLoading ? (
            <div className="h-7 w-28 animate-pulse rounded-md bg-slate-100" />
          ) : (
            <p className="truncate text-2xl font-semibold tracking-tight text-slate-900">
              {value}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClassName}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {comparisonText && !isLoading && (
        <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          {comparisonText}
        </p>
      )}
    </div>
  );
}