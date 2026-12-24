// useOutstanding.ts
import { useQuery } from '@tanstack/react-query';
import { outstandingKeys } from '@/features/outstanding/constants/outstanding.constants';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import type { OutstandingFilters } from '@/features/outstanding/types/outstanding.types';

export function useOutstandingSummary(filters?: OutstandingFilters, referenceDate?: string) {
  return useQuery({
    queryKey: outstandingKeys.summary(filters as Record<string, unknown> | undefined, referenceDate),
    queryFn: () => getOutstandingService().getOutstandingSummary(filters, referenceDate),
  });
}

export function useCompanyOutstandingRows(filters?: OutstandingFilters, referenceDate?: string) {
  return useQuery({
    queryKey: outstandingKeys.companies(filters as Record<string, unknown> | undefined, referenceDate),
    queryFn: () => getOutstandingService().getCompanyOutstandingRows(filters, referenceDate),
  });
}

export function useCompanyOutstanding(
  companyId: string | undefined,
  filters?: OutstandingFilters,
  referenceDate?: string
) {
  return useQuery({
    queryKey: outstandingKeys.companyDetail(
      companyId ?? '',
      filters as Record<string, unknown> | undefined,
      referenceDate
    ),
    queryFn: () => getOutstandingService().getCompanyOutstanding(companyId!, filters, referenceDate),
    enabled: Boolean(companyId),
  });
}
