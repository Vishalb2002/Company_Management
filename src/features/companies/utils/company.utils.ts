import { formatDisplayDate } from '@/features/dashboard/utils/dashboard.utils';
import type { CompanyStatus } from '@/features/companies/types/company.types';

export function normalizeCompanyCode(code: string): string {
  return code.trim().toUpperCase();
}

export function normalizeGstin(gstin?: string): string | undefined {
  if (!gstin) return undefined;
  const cleaned = gstin.trim().toUpperCase();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function formatCompanyDate(isoString: string): string {
  return formatDisplayDate(isoString);
}

export function getCompanyLifecycleMeta(status: CompanyStatus): {
  label: string;
  badgeClass: string;
  nextStatus: CompanyStatus;
  actionLabel: string;
} {
  if (status === 'ACTIVE') {
    return {
      label: 'Active',
      badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      nextStatus: 'INACTIVE',
      actionLabel: 'Deactivate',
    };
  }

  return {
    label: 'Inactive',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    nextStatus: 'ACTIVE',
    actionLabel: 'Activate',
  };
}