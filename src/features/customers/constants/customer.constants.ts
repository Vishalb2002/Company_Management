import type { PaymentTermsOption } from '@/features/customers/types/customer.types';

export const CUSTOMER_ROUTES = {
  list: '/dashboard/customers',
  create: '/dashboard/customers/new',
  details: (customerId: string) => `/dashboard/customers/${customerId}`,
  edit: (customerId: string) => `/dashboard/customers/${customerId}/edit`,
} as const;

export const CUSTOMER_ENDPOINTS = {
  base: '/customers',
  byId: (customerId: string) => `/customers/${customerId}`,
  associations: (customerId: string) => `/customers/${customerId}/companies`,
  associationById: (associationId: string) => `/customer-companies/${associationId}`,
} as const;

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  detail: (customerId: string) => [...customerKeys.all, 'detail', customerId] as const,
  companies: (customerId: string) => [...customerKeys.all, 'companies', customerId] as const,
};

export const PAYMENT_TERMS_OPTIONS: ReadonlyArray<{
  value: PaymentTermsOption;
  label: string;
}> = [
  { value: 'DUE_ON_RECEIPT', label: 'Due on Receipt' },
  { value: 'NET_15', label: 'Net 15 Days' },
  { value: 'NET_30', label: 'Net 30 Days' },
  { value: 'NET_45', label: 'Net 45 Days' },
  { value: 'NET_60', label: 'Net 60 Days' },
];

export const CUSTOMER_CODE_CONFIG = {
  globalPrefix: 'CUST',
  globalPadLength: 5, // -> CUST-00001
  companySegment: 'CUST',
  companyPadLength: 3, // -> <COMPANY_CODE>-CUST-001
} as const;