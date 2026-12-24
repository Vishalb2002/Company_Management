// useOutstandingInvoices.ts
import { useQuery } from '@tanstack/react-query';
import { outstandingKeys } from '@/features/outstanding/constants/outstanding.constants';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import type { OutstandingFilters } from '@/features/outstanding/types/outstanding.types';

export function useOutstandingInvoices(filters?: OutstandingFilters, referenceDate?: string) {
  return useQuery({
    queryKey: outstandingKeys.invoices(filters as Record<string, unknown> | undefined, referenceDate),
    queryFn: () => getOutstandingService().getOutstandingInvoices(filters, referenceDate),
  });
}
