import { Link } from 'react-router-dom';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { PaymentStatusBadge } from '@/features/payments/components/PaymentStatusBadge';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

interface PaymentTableProps {
  payments: PaymentRecord[];
}

const METHOD_LABELS: Record<PaymentRecord['method'], string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank Transfer',
  UPI: 'UPI (Manual)',
  QR_SIMULATED: 'QR (Simulated)',
  CHEQUE: 'Cheque',
  OTHER: 'Other',
};

export function PaymentTable({ payments }: PaymentTableProps) {
  if (payments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">No payments match the current filters.</p>
        <p className="mt-1 text-xs text-slate-500">
          Try clearing filters or record a new payment against an open invoice.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Payment Ref</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-slate-900">
                {payment.paymentReference}
              </td>
              <td className="whitespace-nowrap px-4 py-3">{payment.paymentDate}</td>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                {payment.companyName}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <div>{payment.customerName}</div>
                <div className="font-mono text-[10px] text-slate-400">
                  {payment.companyCustomerCode}
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-800">
                {payment.invoiceNumber}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span>{METHOD_LABELS[payment.method]}</span>
                {payment.method === 'QR_SIMULATED' && (
                  <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                    Simulated
                  </span>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                {formatCurrency(payment.amount, payment.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <PaymentStatusBadge status={payment.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <div className="inline-flex items-center gap-2">
                  <Link
                    to={PAYMENT_ROUTES.details(payment.id)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View
                  </Link>
                  <Link
                    to={PAYMENT_ROUTES.receipt(payment.id)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50/60 px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    Receipt
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}