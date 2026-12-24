import type { OutstandingDueItem } from '@/features/dashboard/types/dashboard.types';
import {
  formatCurrency,
  formatDisplayDate,
  isDateOverdue,
} from '@/features/dashboard/utils/dashboard.utils';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';

interface OutstandingDuesTableProps {
  dues: OutstandingDueItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  currencyCode?: string;
}

export function OutstandingDuesTable({
  dues,
  isLoading,
  error,
  onRetry,
  currencyCode = 'INR',
}: OutstandingDuesTableProps) {
  return (
    <section
      aria-labelledby="outstanding-dues-heading"
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
    >
      <div className="border-b border-slate-200/80 p-5 text-left">
        <h2 id="outstanding-dues-heading" className="text-base font-semibold text-slate-900">
          Outstanding Dues
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Pending receivables tracked separately per company and invoice
        </p>
      </div>

      {isLoading ? (
        <DashboardTableSkeleton rows={4} />
      ) : error ? (
        <DashboardSectionError error={error} onRetry={onRetry} />
      ) : dues.length === 0 ? (
        <DashboardEmptyState
          title="No outstanding dues"
          description="All company invoices are settled with zero pending receivables."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3">
                  Company
                </th>
                <th scope="col" className="px-4 py-3">
                  Invoice #
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Outstanding Amount
                </th>
                <th scope="col" className="px-5 py-3">
                  Due Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {dues.map((due) => {
                const overdue = isDateOverdue(due.dueDate);
                return (
                  <tr key={due.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-900">
                      {due.customerName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="text-xs font-medium text-slate-900">{due.companyName}</div>
                      <div className="font-mono text-[11px] text-slate-500">{due.companyCode}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-700">
                      {due.invoiceNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-rose-600">
                      {formatCurrency(due.outstandingAmount, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-medium ${
                          overdue
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {formatDisplayDate(due.dueDate)}
                        {overdue ? ' (Overdue)' : ''}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}