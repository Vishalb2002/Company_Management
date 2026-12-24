import { getPaymentStatusBadge } from '@/features/payments/utils/payment.utils';
import type { PaymentStatus } from '@/features/payments/types/payment.types';

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const badge = getPaymentStatusBadge(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}