// CompanyOutstandingPage.tsx
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OUTSTANDING_ROUTES } from '@/features/outstanding/constants/outstanding.constants';
import { useCompanyOutstanding } from '@/features/outstanding/hooks/useOutstanding';
import { AgeingSummary } from '@/features/outstanding/components/AgeingSummary';
import {
  CustomerOutstandingTable,
  OutstandingInvoicesTable,
} from '@/features/outstanding/components/OutstandingTable';
import { formatMoney } from '@/features/outstanding/utils/outstanding.utils';

export function CompanyOutstandingPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const { data, isLoading, isError, error } = useCompanyOutstanding(companyId);

  if (isLoading) return <p className="text-xs text-slate-500">Loading company dues...</p>;
  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
        {error instanceof Error ? error.message : 'Company dues not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <Link
        to={OUTSTANDING_ROUTES.dashboard}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Outstanding Overview</span>
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-lg font-bold text-slate-900">{data.company.companyName}</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Invoiced: <strong>{formatMoney(data.company.totalInvoiced, data.company.currency)}</strong>{' '}
          &middot; Received:{' '}
          <strong className="text-emerald-700">
            {formatMoney(data.company.totalReceived, data.company.currency)}
          </strong>{' '}
          &middot; Outstanding:{' '}
          <strong>{formatMoney(data.company.outstandingAmount, data.company.currency)}</strong>{' '}
          &middot; Overdue:{' '}
          <strong className="text-rose-700">
            {formatMoney(data.company.overdueAmount, data.company.currency)}
          </strong>
        </p>
      </div>

      <AgeingSummary overall={data.ageingSummary} currency={data.company.currency} />
      <CustomerOutstandingTable rows={data.customers} />
      <OutstandingInvoicesTable rows={data.invoices} />
    </div>
  );
}
