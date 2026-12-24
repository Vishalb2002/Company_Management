import type { AgeingBucket } from '@/features/outstanding/types/outstanding.types';

export const OUTSTANDING_ROUTES = {
  dashboard: '/dashboard/outstanding',
  invoices: '/dashboard/outstanding/invoices',
  customers: '/dashboard/outstanding/customers',
  customerDetails: (customerCompanyAccountId: string) =>
    `/dashboard/outstanding/customers/${customerCompanyAccountId}`,
  companyDetails: (companyId: string) => `/dashboard/outstanding/companies/${companyId}`,
} as const;

export const OUTSTANDING_ENDPOINTS = {
  summary: '/outstanding/summary',
  invoices: '/outstanding/invoices',
  customers: '/outstanding/customers',
  companies: '/outstanding/companies',
  customerDetails: (accountId: string) => `/outstanding/customers/${accountId}`,
  companyDetails: (companyId: string) => `/outstanding/companies/${companyId}`,
  ageing: '/outstanding/ageing',
  exportReport: '/outstanding/export',
} as const;

export const outstandingKeys = {
  all: ['outstanding'] as const,
  summary: (filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'summary', filters ?? {}, refDate ?? 'today'] as const,
  invoices: (filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'invoices', filters ?? {}, refDate ?? 'today'] as const,
  customers: (filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'customers', filters ?? {}, refDate ?? 'today'] as const,
  companies: (filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'companies', filters ?? {}, refDate ?? 'today'] as const,
  customerDetail: (accountId: string, filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'customer', accountId, filters ?? {}, refDate ?? 'today'] as const,
  companyDetail: (companyId: string, filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'company', companyId, filters ?? {}, refDate ?? 'today'] as const,
  ageing: (filters?: Record<string, unknown>, refDate?: string) =>
    [...outstandingKeys.all, 'ageing', filters ?? {}, refDate ?? 'today'] as const,
};

export const AGEING_BUCKETS_ORDER: ReadonlyArray<{
  bucket: AgeingBucket;
  label: string;
  shortLabel: string;
}> = [
  { bucket: 'NOT_YET_DUE', label: 'Not Yet Due', shortLabel: 'Not Yet Due' },
  { bucket: 'DAYS_1_30', label: '1–30 Days Overdue', shortLabel: '1–30 Days' },
  { bucket: 'DAYS_31_60', label: '31–60 Days Overdue', shortLabel: '31–60 Days' },
  { bucket: 'DAYS_61_90', label: '61–90 Days Overdue', shortLabel: '61–90 Days' },
  { bucket: 'DAYS_90_PLUS', label: 'More Than 90 Days Overdue', shortLabel: 'Above 90 Days' },
];

export const OUTSTANDING_PAGE_SIZE = 10;
