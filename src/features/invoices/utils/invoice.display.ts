import { formatDisplayDate } from '@/features/dashboard/utils/dashboard.utils';
import type { InvoiceLifecycleStatus } from '@/features/invoices/types/invoice.types';

export function formatInvoiceDate(isoDate: string): string {
  return formatDisplayDate(isoDate);
}

export function getInvoiceLifecycleBadge(status: InvoiceLifecycleStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'PAID':
      return {
        label: 'Paid',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    case 'PARTIALLY_PAID':
      return {
        label: 'Partially Paid',
        className: 'border-sky-200 bg-sky-50 text-sky-700',
      };
    case 'OVERDUE':
      return {
        label: 'Overdue',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        className: 'border-slate-300 bg-slate-100 text-slate-600 line-through',
      };
    case 'DRAFT':
      return {
        label: 'Draft',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'ISSUED':
    default:
      return {
        label: 'Issued',
        className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
      };
  }
}   