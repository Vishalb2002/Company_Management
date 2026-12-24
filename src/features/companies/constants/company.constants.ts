import type {
  GstRegistrationType,
  InvoiceNumberingPreference,
} from '@/features/companies/types/company.types';

export const COMPANY_ROUTES = {
  list: '/dashboard/companies',
  create: '/dashboard/companies/new',
  details: (companyId: string) => `/dashboard/companies/${companyId}`,
  edit: (companyId: string) => `/dashboard/companies/${companyId}/edit`,
} as const;

export const COMPANY_ENDPOINTS = {
  base: '/companies',
  byId: (companyId: string) => `/companies/${companyId}`,
  status: (companyId: string) => `/companies/${companyId}/status`,
} as const;

export const companyKeys = {
  all: ['companies'] as const,
  lists: () => [...companyKeys.all, 'list'] as const,
  detail: (companyId: string) => [...companyKeys.all, 'detail', companyId] as const,
};

export const BUSINESS_TYPES = [
  'Private Limited Company',
  'Limited Liability Partnership (LLP)',
  'Partnership Firm',
  'Sole Proprietorship',
  'Public Limited Company',
  'Trading & Distribution',
  'Services & Consultancy',
] as const;

export const GST_REGISTRATION_TYPES: ReadonlyArray<{
  value: GstRegistrationType;
  label: string;
}> = [
  { value: 'REGULAR', label: 'Regular Taxpayer' },
  { value: 'COMPOSITION', label: 'Composition Scheme' },
  { value: 'SEZ_DEVELOPER', label: 'SEZ Unit / Developer' },
  { value: 'INPUT_SERVICE_DISTRIBUTOR', label: 'Input Service Distributor (ISD)' },
  { value: 'UNREGISTERED', label: 'Unregistered / Exempt' },
];

export const INVOICE_NUMBERING_OPTIONS: ReadonlyArray<{
  value: InvoiceNumberingPreference;
  label: string;
}> = [
  { value: 'YEARLY_RESET', label: 'Financial Year Reset (e.g., 2026-27/001)' },
  { value: 'CONTINUOUS', label: 'Continuous Sequential (e.g., INV-0001)' },
  { value: 'MONTHLY_RESET', label: 'Monthly Reset (e.g., 2026-12/001)' },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export const CURRENCY_OPTIONS = [
  { code: 'INR', label: 'INR (₹) - Indian Rupee' },
  { code: 'USD', label: 'USD ($) - US Dollar' },
  { code: 'EUR', label: 'EUR (€) - Euro' },
  { code: 'GBP', label: 'GBP (£) - British Pound' },
] as const;

export const FINANCIAL_YEAR_START_OPTIONS = [
  { value: '04-01', label: 'April 1 (Standard Indian FY)' },
  { value: '01-01', label: 'January 1 (Calendar Year)' },
] as const;

// Standard 15-character Indian GSTIN format check when GST registration is enabled
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const COMPANY_CODE_REGEX = /^[A-Z0-9_-]{3,20}$/;
export const PIN_CODE_REGEX = /^[1-9][0-9]{5}$/;