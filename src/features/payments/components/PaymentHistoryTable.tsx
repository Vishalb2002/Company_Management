// PaymentHistoryTable.tsx
import { Link } from 'react-router-dom';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { PaymentStatusBadge } from '@/features/payments/components/PaymentStatusBadge';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

interface PaymentHistoryTableProps {
  payments: PaymentRecord[];
  showCompanyColumn?: boolean;
}

export function PaymentHistoryTable({
  payments,
  showCompanyColumn = false,
}: PaymentHistoryTableProps) {
  if (payments.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs text-slate-500">
        No payment records found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-3.5 py-2.5">Reference</th>
            <th className="px-3.5 py-2.5">Date</th>
            {showCompanyColumn && <th className="px-3.5 py-2.5">Company</th>}
            <th className="px-3.5 py-2.5">Invoice</th>
            <th className="px-3.5 py-2.5">Method</th>
            <th className="px-3.5 py-2.5 text-right">Amount</th>
            <th className="px-3.5 py-2.5">Status</th>
            <th className="px-3.5 py-2.5 text-right">Receipt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-medium text-slate-900">
                {p.paymentReference}
              </td>
              <td className="whitespace-nowrap px-3.5 py-2.5">{p.paymentDate}</td>
              {showCompanyColumn && (
                <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-slate-800">
                  {p.companyName}
                </td>
              )}
              <td className="whitespace-nowrap px-3.5 py-2.5 font-mono">{p.invoiceNumber}</td>
              <td className="whitespace-nowrap px-3.5 py-2.5">{p.method}</td>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold text-slate-900">
                {formatCurrency(p.amount, p.currency)}
              </td>
              <td className="whitespace-nowrap px-3.5 py-2.5">
                <PaymentStatusBadge status={p.status} />
              </td>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                <Link
                  to={PAYMENT_ROUTES.receipt(p.id)}
                  className="font-medium text-indigo-600 hover:underline"
                >
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}