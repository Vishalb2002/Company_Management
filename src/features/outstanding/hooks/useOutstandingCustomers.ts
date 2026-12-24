// useOutstandingCustomers.ts
import { useQuery } from '@tanstack/react-query';
import { outstandingKeys } from '@/features/outstanding/constants/outstanding.constants';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import type { OutstandingFilters } from '@/features/outstanding/types/outstanding.types';

export function useOutstandingCustomers(filters?: OutstandingFilters, referenceDate?: string) {
  return useQuery({
    queryKey: outstandingKeys.customers(filters as Record<string, unknown> | undefined, referenceDate),
    queryFn: () => getOutstandingService().getOutstandingCustomers(filters, referenceDate),
  });
}

export function useCustomerOutstanding(
  customerCompanyAccountId: string | undefined,
  filters?: OutstandingFilters,
  referenceDate?: string
) {
  return useQuery({
    queryKey: outstandingKeys.customerDetail(
      customerCompanyAccountId ?? '',
      filters as Record<string, unknown> | undefined,
      referenceDate
    ),
    queryFn: () =>
      getOutstandingService().getCustomerOutstanding(
        customerCompanyAccountId!,
        filters,
        referenceDate
      ),
    enabled: Boolean(customerCompanyAccountId),
  });
}
