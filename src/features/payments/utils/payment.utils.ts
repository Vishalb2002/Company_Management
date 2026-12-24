import type {
  CompanyPaymentConfig,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
} from '@/features/payments/types/payment.types';

/**
 * Only RECORDED and CLEARED payments count toward collected/effective payment totals.
 * PENDING cheques, BOUNCED cheques, and REVERSED payments are excluded from collected totals.
 */
export function isPaymentCollected(status: PaymentStatus): boolean {
  return status === 'RECORDED' || status === 'CLEARED';
}

export function calculateCollectedAmount(payments: PaymentRecord[]): number {
  const scaled = payments
    .filter((p) => isPaymentCollected(p.status))
    .reduce((sum, p) => sum + Math.round(p.amount * 100), 0);
  return Math.round(scaled) / 100;
}

export function buildSimulatedQrPayload(params: {
  config: CompanyPaymentConfig;
  companyName: string;
  amount: number;
  currency?: string;
}): string {
  const upi = params.config.upiId || 'configured-upi@demo';
  const payee = params.config.payeeName || params.companyName;
  const amt = Number.isFinite(params.amount) ? params.amount.toFixed(2) : '0.00';
  const curr = params.currency || 'INR';
  return `SIMULATED-QR://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(
    payee
  )}&am=${amt}&cu=${curr}`;
}

export function generatePaymentReference(method: PaymentMethod, companyCode: string): string {
  const prefixMap: Record<PaymentMethod, string> = {
    CASH: 'CSH',
    BANK_TRANSFER: 'BNK',
    UPI: 'UPI',
    QR_SIMULATED: 'QRSIM',
    CHEQUE: 'CHQ',
    OTHER: 'OTH',
  };
  const suffix = String(Date.now()).slice(-6);
  return `${companyCode.replace(/[^A-Z0-9]/gi, '').toUpperCase()}-${prefixMap[method]}-${suffix}`;
}

export function getPaymentStatusBadge(status: PaymentStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'CLEARED':
      return {
        label: 'Cleared',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    case 'RECORDED':
      return {
        label: 'Recorded',
        className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
      };
    case 'PENDING':
      return {
        label: 'Pending (Uncollected)',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'BOUNCED':
      return {
        label: 'Bounced',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
      };
    case 'REVERSED':
    default:
      return {
        label: 'Reversed',
        className: 'border-slate-300 bg-slate-100 text-slate-600 line-through',
      };
  }
}