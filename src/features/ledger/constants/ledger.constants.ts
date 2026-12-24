import type { LedgerTransactionType } from '@/features/ledger/types/ledger.types';

export const LEDGER_ROUTES = {
  overview: '/dashboard/ledger',
  customerAccount: (customerCompanyAccountId: string) =>
    `/dashboard/ledger/${customerCompanyAccountId}`,
} as const;

export const LEDGER_ENDPOINTS = {
  accounts: '/ledger/accounts',
  customerLedger: (accountId: string) => `/ledger/accounts/${accountId}`,
  summary: (accountId: string) => `/ledger/accounts/${accountId}/summary`,
  adjustments: '/ledger/adjustments',
  statement: (accountId: string) => `/ledger/accounts/${accountId}/statement`,
} as const;

export const LEDGER_STORAGE_KEYS = {
  adjustments: 'ca_prototype_ledger_adjustments_v1',
} as const;

export const ledgerKeys = {
  all: ['ledger'] as const,
  accounts: (filters?: Record<string, unknown>) =>
    [...ledgerKeys.all, 'accounts', filters ?? {}] as const,
  customerLedger: (accountId: string, filters?: Record<string, unknown>) =>
    [...ledgerKeys.all, 'customer', accountId, filters ?? {}] as const,
  summary: (accountId: string) => [...ledgerKeys.all, 'summary', accountId] as const,
  statement: (accountId: string, dateRange?: Record<string, unknown>) =>
    [...ledgerKeys.all, 'statement', accountId, dateRange ?? {}] as const,
};

export const LEDGER_TRANSACTION_TYPE_OPTIONS: ReadonlyArray<{
  value: LedgerTransactionType;
  label: string;
  isFutureReady?: boolean;
}> = [
  { value: 'OPENING_BALANCE', label: 'Opening Balance' },
  { value: 'INVOICE', label: 'Invoice' },
  { value: 'PAYMENT', label: 'Payment' },
  { value: 'DEBIT_ADJUSTMENT', label: 'Debit Adjustment' },
  { value: 'CREDIT_ADJUSTMENT', label: 'Credit Adjustment' },
  { value: 'CREDIT_NOTE', label: 'Credit Note (Future)', isFutureReady: true },
  { value: 'DEBIT_NOTE', label: 'Debit Note (Future)', isFutureReady: true },
];

export const LEDGER_PAGE_SIZE = 15;
