import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { DASHBOARD_ROUTES } from '@/features/dashboard/constants/dashboard.constants';

interface ModulePlaceholderPageProps {
  title: string;
  description: string;
}

export function ModulePlaceholderPage({ title, description }: ModulePlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Layers className="h-6 w-6" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 text-xs font-medium text-slate-600">
        Module Scheduled
      </span>
      <h2 className="mt-3 text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{description}</p>
      <div className="mt-6">
        <Link
          to={DASHBOARD_ROUTES.root}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard Overview</span>
        </Link>
      </div>
    </div>
  );
}