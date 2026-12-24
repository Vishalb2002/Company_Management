// CustomerOutstandingPage.tsx
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OUTSTANDING_ROUTES } from '@/features/outstanding/constants/outstanding.constants';
import { useCustomerOutstanding } from '@/features/outstanding/hooks/useOutstandingCustomers';
import { OutstandingInvoicesTable } from '@/features/outstanding/components/OutstandingTable';
import { formatMoney } from '@/features/outstanding/utils/outstanding.utils';

export function CustomerOutstandingPage() {
  const { customerCompanyAccountId } = useParams<{ customerCompanyAccountId: string }>();
  const { data, isLoading, isError, error } = useCustomerOutstanding(customerCompanyAccountId);

  if (isLoading) return <p className="text-xs text-slate-500">Loading account dues...</p>;
  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
        {error instanceof Error ? error.message : 'Account dues not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <Link
        to={OUTSTANDING_ROUTES.customers}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Customer Dues</span>
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-lg font-bold text-slate-900">{data.customerName}</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Global ID: <span className="font-mono">{data.globalCustomerCode}</span> &middot; Company:{' '}
          <strong>{data.companyName}</strong> &middot; Account ID:{' '}
          <span className="font-mono text-indigo-700">{data.companyCustomerCode}</span> &middot;
          Status: <strong>{data.accountStatus}</strong>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] uppercase text-slate-500">Total Outstanding</p>
          <p className="mt-1 text-xl font-bold">{formatMoney(data.summary.totalOutstanding, data.currency)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] uppercase text-slate-500">Total Overdue</p>
          <p className="mt-1 text-xl font-bold text-rose-700">{formatMoney(data.summary.totalOverdue, data.currency)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] uppercase text-slate-500">Not Yet Due</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{formatMoney(data.summary.notYetDue, data.currency)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] uppercase text-slate-500">Outstanding Invoices</p>
          <p className="mt-1 text-xl font-bold">{data.summary.outstandingInvoicesCount}</p>
        </div>
      </div>

      <OutstandingInvoicesTable rows={data.invoices} />

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Associated Payment History</h2>
        {data.payments.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No payments linked to these open invoices.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {data.payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <span className="font-mono font-medium">{p.paymentReference}</span>
                <span>{p.paymentDate}</span>
                <span>{p.status}</span>
                <span className="font-semibold">{formatMoney(p.amount, data.currency)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
