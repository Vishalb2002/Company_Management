import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FileText, Printer } from 'lucide-react';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { usePayment } from '@/features/payments/hooks/usePayments';
import { useUpdatePaymentStatus } from '@/features/payments/hooks/usePaymentMutations';
import { getPaymentService } from '@/features/payments/services/payment.adapter';
import { syncInvoicePaymentSummary } from '@/features/payments/utils/payment-invoice-sync';
import { PaymentStatusBadge } from '@/features/payments/components/PaymentStatusBadge';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentStatus } from '@/features/payments/types/payment.types';

export function PaymentDetailsPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const queryClient = useQueryClient();

  const { data: payment, isLoading, isError, error } = usePayment(paymentId);
  const updateStatusMutation = useUpdatePaymentStatus();

  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const handleStatusChange = async (nextStatus: PaymentStatus) => {
    if (!payment) return;
    setActionError(null);
    try {
      const updated = await updateStatusMutation.mutateAsync({
        paymentId: payment.id,
        status: nextStatus,
        reason: reason.trim() || undefined,
      });
      const latestPayments = await getPaymentService().getPayments();
      await syncInvoicePaymentSummary(updated.invoiceId, latestPayments);
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setReason('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not update payment status.'
      );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
        Loading payment details...
      </div>
    );
  }

  if (isError || !payment) {
    return (
      <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-left">
        <p className="text-sm font-semibold text-rose-800">Payment not found</p>
        <p className="text-xs text-rose-700">
          {error instanceof Error ? error.message : 'Unable to locate this payment record.'}
        </p>
        <Link
          to={PAYMENT_ROUTES.list}
          className="inline-flex rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white"
        >
          Back to Payments
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={PAYMENT_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Payments</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/dashboard/invoices/${payment.invoiceId}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Invoice ({payment.invoiceNumber})</span>
          </Link>

          <Link
            to={PAYMENT_ROUTES.receipt(payment.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Receipt</span>
          </Link>
        </div>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-mono text-lg font-bold text-slate-900">
                {payment.paymentReference}
              </h1>
              <PaymentStatusBadge status={payment.status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Receipt: <span className="font-mono">{payment.receiptNumber}</span> &middot; Recorded
              on {payment.paymentDate} &middot;{' '}
              {payment.verificationLabel === 'SIMULATED_PROTOTYPE'
                ? 'Simulated Prototype Entry'
                : 'Manually Recorded'}
            </p>
          </div>

          <div className="text-right">
            <span className="block text-[11px] uppercase text-slate-400">Payment Amount</span>
            <span className="text-2xl font-bold text-slate-900">
              {formatCurrency(payment.amount, payment.currency)}
            </span>
          </div>
        </div>

        <dl className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">Company</dt>
            <dd className="mt-1 font-semibold text-slate-900">{payment.companyName}</dd>
            <dd className="font-mono text-[11px] text-slate-500">{payment.companyCode}</dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">Customer</dt>
            <dd className="mt-1 font-semibold text-slate-900">{payment.customerName}</dd>
            <dd className="font-mono text-[11px] text-slate-500">
              {payment.companyCustomerCode}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">
              Method &amp; Received By
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">{payment.method}</dd>
            <dd className="text-[11px] text-slate-500">By: {payment.receivedBy}</dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">Invoice</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              {payment.invoiceNumber}
            </dd>
            <dd className="text-[11px] text-slate-500">ID: {payment.invoiceId}</dd>
          </div>
        </dl>

        <div className="rounded-xl border border-slate-200 p-4 text-xs">
          <h2 className="font-semibold text-slate-800">Instrument &amp; Notes</h2>
          <div className="mt-2 grid gap-2 text-slate-600 sm:grid-cols-2">
            {payment.methodDetails.bankName && (
              <div>Bank: <strong>{payment.methodDetails.bankName}</strong></div>
            )}
            {payment.methodDetails.transactionReference && (
              <div>
                Bank Ref: <strong className="font-mono">{payment.methodDetails.transactionReference}</strong>
              </div>
            )}
            {payment.methodDetails.upiTransactionId && (
              <div>
                UPI Txn ID:{' '}
                <strong className="font-mono">{payment.methodDetails.upiTransactionId}</strong>
              </div>
            )}
            {payment.methodDetails.chequeNumber && (
              <div>
                Cheque #: <strong className="font-mono">{payment.methodDetails.chequeNumber}</strong>
                {payment.methodDetails.expectedClearanceDate
                  ? ` (Exp. Clearance: ${payment.methodDetails.expectedClearanceDate})`
                  : ''}
              </div>
            )}
            {payment.methodDetails.simulatedReference && (
              <div>
                Simulated Ref:{' '}
                <strong className="font-mono">{payment.methodDetails.simulatedReference}</strong>
              </div>
            )}
          </div>
          {payment.notes && <p className="mt-2 text-slate-500">Notes: {payment.notes}</p>}
        </div>

        {/* Status controls: cheque clearance/bounce or reversal without mutating historical amount */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Status &amp; Reconciliation Actions
          </h2>

          {actionError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{actionError}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional reason or clearance note..."
              className="h-9 min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 text-xs"
            />

            {payment.method === 'CHEQUE' && payment.status !== 'CLEARED' && (
              <button
                type="button"
                disabled={updateStatusMutation.isPending}
                onClick={() => handleStatusChange('CLEARED')}
                className="h-9 rounded-xl bg-emerald-600 px-3.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Mark Cleared
              </button>
            )}

            {payment.method === 'CHEQUE' && payment.status !== 'BOUNCED' && (
              <button
                type="button"
                disabled={updateStatusMutation.isPending}
                onClick={() => handleStatusChange('BOUNCED')}
                className="h-9 rounded-xl border border-rose-300 bg-rose-50 px-3.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                Mark Bounced
              </button>
            )}

            {payment.status !== 'REVERSED' && (
              <button
                type="button"
                disabled={updateStatusMutation.isPending}
                onClick={() => handleStatusChange('REVERSED')}
                className="h-9 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Reverse Payment
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}