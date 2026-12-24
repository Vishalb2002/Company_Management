import type {
  CompanyStatus,
  InvoicePaymentStatus,
  PaymentMethod,
} from '@/features/dashboard/types/dashboard.types';

export function formatCurrency(amount: number, currencyCode = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toLocaleString('en-IN')}`;
  }
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function isDateOverdue(isoDate: string): boolean {
  const due = new Date(isoDate);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

export function getCompanyStatusBadge(status: CompanyStatus): { label: string; className: string } {
  switch (status) {
    case 'ACTIVE':
      return {
        label: 'Active',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    case 'ON_HOLD':
      return {
        label: 'On Hold',
        className: 'border-amber-200 bg-amber-50 text-amber-700',
      };
    case 'INACTIVE':
    default:
      return {
        label: 'Inactive',
        className: 'border-slate-200 bg-slate-100 text-slate-600',
      };
  }
}

export function getInvoiceStatusBadge(status: InvoicePaymentStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'PAID':
      return {
        label: 'Paid',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    case 'PARTIAL':
      return {
        label: 'Partial',
        className: 'border-sky-200 bg-sky-50 text-sky-700',
      };
    case 'OVERDUE':
      return {
        label: 'Overdue',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
      };
    case 'UNPAID':
    default:
      return {
        label: 'Unpaid',
        className: 'border-amber-200 bg-amber-50 text-amber-700',
      };
  }
}

export function formatPaymentMethod(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    BANK_TRANSFER: 'Bank Transfer',
    UPI: 'UPI',
    CHEQUE: 'Cheque',
    CASH: 'Cash',
    CARD: 'Card',
  };
  return labels[method] ?? method;
}