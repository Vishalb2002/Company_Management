import type { RecentPaymentItem } from '@/features/dashboard/types/dashboard.types';
import {
  formatCurrency,
  formatDisplayDate,
  formatPaymentMethod,
} from '@/features/dashboard/utils/dashboard.utils';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';

interface RecentPaymentsTableProps {
  payments: RecentPaymentItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  currencyCode?: string;
}

export function RecentPaymentsTable({
  payments,
  isLoading,
  error,
  onRetry,
  currencyCode = 'INR',
}: RecentPaymentsTableProps) {
  return (
    <section
      aria-labelledby="recent-payments-heading"
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
    >
      <div className="border-b border-slate-200/80 p-5 text-left">
        <h2 id="recent-payments-heading" className="text-base font-semibold text-slate-900">
          Recent Payments
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Incoming customer settlements mapped to each receiving company
        </p>
      </div>

      {isLoading ? (
        <DashboardTableSkeleton rows={4} />
      ) : error ? (
        <DashboardSectionError error={error} onRetry={onRetry} />
      ) : payments.length === 0 ? (
        <DashboardEmptyState
          title="No recent payments"
          description="Recorded customer payments will appear here with company attribution."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Payment Ref
                </th>
                <th scope="col" className="px-4 py-3">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3">
                  Company
                </th>
                <th scope="col" className="px-4 py-3">
                  Payment Date
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3">
                  Method
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {payment.paymentReference}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-800">
                    {payment.customerName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="text-xs font-medium text-slate-900">{payment.companyName}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {payment.companyCode}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {formatDisplayDate(payment.paymentDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-emerald-700">
                    {formatCurrency(payment.amount, currencyCode)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {formatPaymentMethod(payment.paymentMethod)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}