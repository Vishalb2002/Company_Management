import type { DiscountType, InvoiceType } from '@/features/invoices/types/invoice.types';

export const INVOICE_ROUTES = {
  list: '/dashboard/invoices',
  create: '/dashboard/invoices/new',
  details: (invoiceId: string) => `/dashboard/invoices/${invoiceId}`,
  edit: (invoiceId: string) => `/dashboard/invoices/${invoiceId}/edit`,
} as const;

export const INVOICE_ENDPOINTS = {
  base: '/invoices',
  byId: (invoiceId: string) => `/invoices/${invoiceId}`,
  previewNumber: '/invoices/preview-number',
  cancel: (invoiceId: string) => `/invoices/${invoiceId}/cancel`,
} as const;

export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  detail: (invoiceId: string) => [...invoiceKeys.all, 'detail', invoiceId] as const,
  previewNumber: (companyId: string, invoiceDate?: string) =>
    [...invoiceKeys.all, 'preview-number', companyId, invoiceDate ?? ''] as const,
};

export const INVOICE_TYPES: ReadonlyArray<{ value: InvoiceType; label: string }> = [
  { value: 'GST', label: 'GST Invoice' },
  { value: 'NON_GST', label: 'Non-GST Invoice' },
];

export const DISCOUNT_TYPES: ReadonlyArray<{ value: DiscountType; label: string }> = [
  { value: 'PERCENTAGE', label: 'Percentage (%)' },
  { value: 'FIXED', label: 'Fixed Amount' },
];

export const COMMON_UNITS = ['Nos', 'Kg', 'Box', 'Set', 'Hour', 'Day', 'Meter', 'Litre'] as const;

export const COMMON_GST_RATES = [0, 5, 12, 18, 28] as const;

export const DEFAULT_TERMS_AND_CONDITIONS =
  'Payment due within agreed terms. Disputes, if any, are subject to local jurisdiction.';