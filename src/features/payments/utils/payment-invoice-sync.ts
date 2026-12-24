import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';
import { calculateCollectedAmount } from '@/features/payments/utils/payment.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

/**
 * Recomputes collected payments for `invoiceId` across all payment records
 * and synchronizes the invoice's payment summary & lifecycle status.
 * Never alters DRAFT or CANCELLED invoices.
 */
export async function syncInvoicePaymentSummary(
  invoiceId: string,
  allPayments: PaymentRecord[]
): Promise<void> {
  const invoiceService = getInvoiceService();
  const invoice = await invoiceService.getInvoiceById(invoiceId);

  if (invoice.recordStatus === 'DRAFT' || invoice.effectiveStatus === 'CANCELLED') {
    return;
  }

  const invoicePayments = allPayments.filter((p) => p.invoiceId === invoiceId);
  const collectedAmount = calculateCollectedAmount(invoicePayments);
  const grandTotal = invoice.totals.grandTotal;
  const balanceDue = Math.max(0, Math.round((grandTotal - collectedAmount) * 100) / 100);

  const isPastDue =
    Boolean(invoice.dueDate) &&
    invoice.dueDate < new Date().toISOString().slice(0, 10) &&
    balanceDue > 0.005;

  let nextEffectiveStatus: typeof invoice.effectiveStatus = 'ISSUED';
  if (balanceDue <= 0.005 && grandTotal > 0) {
    nextEffectiveStatus = 'PAID';
  } else if (collectedAmount > 0.005) {
    nextEffectiveStatus = isPastDue ? 'OVERDUE' : 'PARTIALLY_PAID';
  } else if (isPastDue) {
    nextEffectiveStatus = 'OVERDUE';
  }

  await invoiceService.updatePaymentSummary?.(invoiceId, {
    paidAmount: collectedAmount,
    balanceDue,
    effectiveStatus: nextEffectiveStatus,
  });
}