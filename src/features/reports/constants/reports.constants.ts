import type { FinancialPeriodPreset } from '@/features/reports/types/reports.types';

export const REPORTS_ROUTES = {
  dashboard: '/dashboard/reports',
  sales: '/dashboard/reports/sales',
  payments: '/dashboard/reports/payments',
  receivables: '/dashboard/reports/receivables',
  companies: '/dashboard/reports/companies',
  customers: '/dashboard/reports/customers',
  invoices: '/dashboard/reports/invoices',
  tax: '/dashboard/reports/tax',
} as const;

export const REPORTS_ENDPOINTS = {
  overview: '/reports/overview',
  sales: '/reports/sales',
  payments: '/reports/payments',
  receivables: '/reports/receivables',
  companies: '/reports/companies',
  customers: '/reports/customers',
  invoices: '/reports/invoices',
  tax: '/reports/tax',
  exportReport: '/reports/export',
} as const;

export const reportKeys = {
  all: ['reports'] as const,
  overview: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'overview', filters, refDate ?? 'default'] as const,
  sales: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'sales', filters, refDate ?? 'default'] as const,
  payments: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'payments', filters, refDate ?? 'default'] as const,
  receivables: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'receivables', filters, refDate ?? 'default'] as const,
  companies: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'companies', filters, refDate ?? 'default'] as const,
  customers: (filters: Record<string, unknown>, refDate?: string) =>
    [...reportKeys.all, 'customers', filters, refDate ?? 'default'] as const,
  invoices: (filters: Record<string, unknown>) =>
    [...reportKeys.all, 'invoices', filters] as const,
  tax: (filters: Record<string, unknown>) => [...reportKeys.all, 'tax', filters] as const,
};

export const FINANCIAL_PERIOD_OPTIONS: ReadonlyArray<{
  value: FinancialPeriodPreset;
  label: string;
}> = [
  { value: 'TODAY', label: 'Today' },
  { value: 'THIS_WEEK', label: 'This Week' },
  { value: 'THIS_MONTH', label: 'This Month' },
  { value: 'LAST_MONTH', label: 'Last Month' },
  { value: 'THIS_QUARTER', label: 'This Quarter' },
  { value: 'THIS_YEAR', label: 'This Year' },
  { value: 'LAST_YEAR', label: 'Last Year' },
  { value: 'CUSTOM', label: 'Custom Range' },
];

export const INACTIVITY_THRESHOLD_DAYS = 60;
