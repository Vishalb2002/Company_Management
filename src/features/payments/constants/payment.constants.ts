import type { PaymentMethod, PaymentStatus } from '@/features/payments/types/payment.types';

export const PAYMENT_ROUTES = {
  list: '/dashboard/payments',
  create: '/dashboard/payments/new',
  details: (paymentId: string) => `/dashboard/payments/${paymentId}`,
  receipt: (paymentId: string) => `/dashboard/payments/${paymentId}/receipt`,
} as const;

export const PAYMENT_ENDPOINTS = {
  base: '/payments',
  byId: (paymentId: string) => `/payments/${paymentId}`,
  byInvoice: (invoiceId: string) => `/payments/invoice/${invoiceId}`,
  status: (paymentId: string) => `/payments/${paymentId}/status`,
  companyConfig: (companyId: string) => `/payments/config/${companyId}`,
} as const;

export const paymentKeys = {
  all: ['payments'] as const,
  lists: () => [...paymentKeys.all, 'list'] as const,
  detail: (paymentId: string) => [...paymentKeys.all, 'detail', paymentId] as const,
  byInvoice: (invoiceId: string) => [...paymentKeys.all, 'invoice', invoiceId] as const,
  companyConfig: (companyId: string) => [...paymentKeys.all, 'config', companyId] as const,
};

export const PAYMENT_METHODS: ReadonlyArray<{ value: PaymentMethod; label: string }> = [
  { value: 'CASH', label: 'Cash' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'UPI', label: 'UPI (Manually Recorded)' },
  { value: 'QR_SIMULATED', label: 'QR Payment (Simulated)' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'OTHER', label: 'Other' },
];

export const PAYMENT_STATUSES: ReadonlyArray<{ value: PaymentStatus; label: string }> = [
  { value: 'RECORDED', label: 'Recorded' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CLEARED', label: 'Cleared' },
  { value: 'BOUNCED', label: 'Bounced' },
  { value: 'REVERSED', label: 'Reversed' },
];