import { useMemo } from 'react';
import { calculateCollectedAmount } from '@/features/payments/utils/payment.utils';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

interface PaymentSummaryCardsProps {
  payments: PaymentRecord[];
  currency?: string;
}

export function PaymentSummaryCards({ payments, currency = 'INR' }: PaymentSummaryCardsProps) {
  const summary = useMemo(() => {
    const totalCount = payments.length;
    const totalReceived = calculateCollectedAmount(payments);

    const cashCollected = calculateCollectedAmount(payments.filter((p) => p.method === 'CASH'));

    const digitalCollected = calculateCollectedAmount(
      payments.filter(
        (p) =>
          p.method === 'BANK_TRANSFER' ||
          p.method === 'UPI' ||
          p.method === 'QR_SIMULATED'
      )
    );

    const pendingCheques = payments.filter(
      (p) => p.method === 'CHEQUE' && p.status === 'PENDING'
    );
    const pendingChequeAmount = pendingCheques.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalCount,
      totalReceived,
      cashCollected,
      digitalCollected,
      pendingChequeCount: pendingCheques.length,
      pendingChequeAmount,
    };
  }, [payments]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Total Payments Recorded
        </p>
        <p className="mt-1.5 text-xl font-bold text-slate-900">{summary.totalCount}</p>
        <p className="mt-1 text-[11px] text-slate-400">All entries in log</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Total Amount Received
        </p>
        <p className="mt-1.5 text-xl font-bold text-emerald-700">
          {formatCurrency(summary.totalReceived, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Recorded &amp; cleared only</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Cash Payments
        </p>
        <p className="mt-1.5 text-xl font-bold text-slate-900">
          {formatCurrency(summary.cashCollected, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Collected cash entries</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Digital Payments
        </p>
        <p className="mt-1.5 text-xl font-bold text-slate-900">
          {formatCurrency(summary.digitalCollected, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Bank, UPI &amp; simulated QR</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-amber-800">
          Pending Cheques
        </p>
        <p className="mt-1.5 text-xl font-bold text-amber-900">
          {formatCurrency(summary.pendingChequeAmount, currency)}
        </p>
        <p className="mt-1 text-[11px] text-amber-700">
          {summary.pendingChequeCount} uncollected cheque(s)
        </p>
      </div>
    </div>
  );
}