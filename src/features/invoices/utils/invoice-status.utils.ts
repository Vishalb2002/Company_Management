// invoice-status.utils.ts
import { roundCurrency } from './invoice.calculations.ts';
import type { Invoice, InvoiceStatus } from '../types/invoice.types';

export function getPaidAmount(invoice: Pick<Invoice, 'simulatedPayment' | 'status' | 'totals'>): number {
  if (invoice.status === 'CANCELLED' || invoice.status === 'DRAFT') return 0;
  if (invoice.status === 'PAID') return invoice.totals.grandTotal;
  return roundCurrency(invoice.simulatedPayment?.simulatedPaidAmount ?? 0);
}

export function getBalanceDue(invoice: Pick<Invoice, 'simulatedPayment' | 'status' | 'totals'>): number {
  if (invoice.status === 'CANCELLED' || invoice.status === 'DRAFT') return 0;
  const paid = getPaidAmount(invoice);
  return roundCurrency(Math.max(0, invoice.totals.grandTotal - paid));
}

export function deriveEffectiveInvoiceStatus(
  invoice: Invoice,
  todayIso: string = new Date().toISOString().slice(0, 10)
): InvoiceStatus {
  if (invoice.status === 'CANCELLED' || invoice.status === 'DRAFT') {
    return invoice.status;
  }
  const balanceDue = getBalanceDue(invoice);
  if (balanceDue <= 0 && invoice.totals.grandTotal > 0) {
    return 'PAID';
  }
  if (balanceDue > 0 && invoice.dueDate < todayIso) {
    return 'OVERDUE';
  }
  if (getPaidAmount(invoice) > 0) {
    return 'PARTIALLY_PAID';
  }
  return 'ISSUED';
}