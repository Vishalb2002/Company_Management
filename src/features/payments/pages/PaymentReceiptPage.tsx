import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { usePayment, usePaymentsByInvoice } from '@/features/payments/hooks/usePayments';
import { useInvoice } from '@/features/invoices/hooks/useInvoice';
import { calculateCollectedAmount } from '@/features/payments/utils/payment.utils';
import { PaymentReceipt } from '@/features/payments/components/PaymentReceipt';
import { PaymentPrintActions } from '@/features/payments/components/PaymentPrintActions';

export function PaymentReceiptPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const { data: payment, isLoading } = usePayment(paymentId);
  const { data: invoice } = useInvoice(payment?.invoiceId);
  const { data: invoicePayments = [] } = usePaymentsByInvoice(payment?.invoiceId);

  const remainingInvoiceBalance = useMemo(() => {
    if (!invoice) return undefined;
    const collected = calculateCollectedAmount(invoicePayments);
    return Math.max(0, Math.round((invoice.totals.grandTotal - collected) * 100) / 100);
  }, [invoice, invoicePayments]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
        Preparing receipt...
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
        Receipt not found.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <Link
          to={PAYMENT_ROUTES.details(payment.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Payment Details</span>
        </Link>

        <PaymentPrintActions />
      </div>

      <PaymentReceipt
        payment={payment}
        remainingInvoiceBalance={remainingInvoiceBalance}
      />
    </div>
  );
}