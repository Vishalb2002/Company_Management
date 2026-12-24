// src/features/customers/hooks/useCustomerCompanies.ts
import { useQuery } from '@tanstack/react-query';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';

export function useCustomerCompanies(customerId: string | undefined) {
  return useQuery({
    queryKey: customerKeys.companies(customerId ?? ''),
    queryFn: async () => {
      const detail = await getCustomerService().getCustomerById(customerId!);
      return detail.associations;
    },
    enabled: Boolean(customerId),
  });
}