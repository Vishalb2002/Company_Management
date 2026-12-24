// useAgeingSummary.ts
import { useQuery } from '@tanstack/react-query';
import { outstandingKeys } from '@/features/outstanding/constants/outstanding.constants';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import type { OutstandingFilters } from '@/features/outstanding/types/outstanding.types';

export function useAgeingSummary(filters?: OutstandingFilters, referenceDate?: string) {
  return useQuery({
    queryKey: outstandingKeys.ageing(filters as Record<string, unknown> | undefined, referenceDate),
    queryFn: () => getOutstandingService().getAgeingSummary(filters, referenceDate),
  });
}
