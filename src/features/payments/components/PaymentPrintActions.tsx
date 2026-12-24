// PaymentPrintActions.tsx & PaymentReceipt.tsx
import { Printer } from 'lucide-react';
import { PaymentStatusBadge } from '@/features/payments/components/PaymentStatusBadge';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

export function PaymentPrintActions() {
  return (
    <div className="flex items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex h-9 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Print / Save PDF</span>
      </button>
    </div>
  );
}

interface PaymentReceiptProps {
  payment: PaymentRecord;
  remainingInvoiceBalance?: number;
  amountInWords?: string;
}

export function PaymentReceipt({
  payment,
  remainingInvoiceBalance,
  amountInWords,
}: PaymentReceiptProps) {
  return (
    <article className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 text-left print:max-w-none print:rounded-none print:border-0 print:p-0">
      <div className="flex items-start justify-between border-b border-slate-200 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
            Official Payment Receipt
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">{payment.companyName}</h1>
          <p className="font-mono text-xs text-slate-500">{payment.companyCode}</p>
        </div>
        <div className="text-right">
          <div className="font-mono text-sm font-bold text-slate-900">{payment.receiptNumber}</div>
          <div className="text-xs text-slate-500">Date: {payment.paymentDate}</div>
          <div className="mt-1">
            <PaymentStatusBadge status={payment.status} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="block text-[10px] font-semibold uppercase text-slate-400">
            Received From
          </span>
          <p className="mt-0.5 font-semibold text-slate-900">{payment.customerName}</p>
          <p className="font-mono text-[11px] text-slate-500">
            Account: {payment.companyCustomerCode}
          </p>
        </div>
        <div>
          <span className="block text-[10px] font-semibold uppercase text-slate-400">
            Against Invoice &amp; Method
          </span>
          <p className="mt-0.5 font-mono font-semibold text-slate-900">
            {payment.invoiceNumber}
          </p>
          <p className="text-[11px] text-slate-600">
            Method: {payment.method} &middot; Ref: {payment.paymentReference}
          </p>
        </div>
      </div>

      <div className="flex items-baseline justify-between rounded-xl border border-slate-200 p-4">
        <span className="text-xs font-semibold uppercase text-slate-600">Amount Received</span>
        <span className="text-xl font-bold text-slate-900">
          {formatCurrency(payment.amount, payment.currency)}
        </span>
      </div>

      {amountInWords && (
        <p className="text-xs text-slate-600">
          <strong className="text-slate-800">Amount in Words:</strong> {amountInWords}
        </p>
      )}

      {typeof remainingInvoiceBalance === 'number' && (
        <p className="text-xs text-slate-600">
          <strong className="text-slate-800">Remaining Invoice Balance:</strong>{' '}
          {formatCurrency(remainingInvoiceBalance, payment.currency)}
        </p>
      )}

      <div className="flex items-end justify-between border-t border-slate-200 pt-6 text-xs text-slate-600">
        <div>
          Received By: <strong className="text-slate-900">{payment.receivedBy}</strong>
          {payment.notes && <p className="mt-1 text-[11px] text-slate-500">{payment.notes}</p>}
        </div>
        <div className="text-right">
          <div className="h-8 w-36 border-b border-slate-300" />
          <span className="mt-1 block text-[11px] text-slate-500">Authorized Signature</span>
        </div>
      </div>
    </article>
  );
}