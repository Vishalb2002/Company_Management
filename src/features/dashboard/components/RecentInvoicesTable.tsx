import type { RecentInvoiceItem } from '@/features/dashboard/types/dashboard.types';
import {
  formatCurrency,
  formatDisplayDate,
  getInvoiceStatusBadge,
} from '@/features/dashboard/utils/dashboard.utils';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';

interface RecentInvoicesTableProps {
  invoices: RecentInvoiceItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  currencyCode?: string;
}

export function RecentInvoicesTable({
  invoices,
  isLoading,
  error,
  onRetry,
  currencyCode = 'INR',
}: RecentInvoicesTableProps) {
  return (
    <section
      aria-labelledby="recent-invoices-heading"
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
    >
      <div className="border-b border-slate-200/80 p-5 text-left">
        <h2 id="recent-invoices-heading" className="text-base font-semibold text-slate-900">
          Recent Invoices
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Latest customer billing records tagged to each issuing company
        </p>
      </div>

      {isLoading ? (
        <DashboardTableSkeleton rows={4} />
      ) : error ? (
        <DashboardSectionError error={error} onRetry={onRetry} />
      ) : invoices.length === 0 ? (
        <DashboardEmptyState
          title="No recent invoices"
          description="Invoices issued across your registered companies will appear here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Invoice #
                </th>
                <th scope="col" className="px-4 py-3">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3">
                  Company
                </th>
                <th scope="col" className="px-4 py-3">
                  Invoice Date
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Total Amount
                </th>
                <th scope="col" className="px-5 py-3">
                  Payment Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {invoices.map((invoice) => {
                const badge = getInvoiceStatusBadge(invoice.paymentStatus);
                return (
                  <tr key={invoice.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-800">
                      {invoice.customerName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="text-xs font-medium text-slate-900">{invoice.companyName}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {invoice.companyCode}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                      {formatDisplayDate(invoice.invoiceDate)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-slate-900">
                      {formatCurrency(invoice.totalAmount, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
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