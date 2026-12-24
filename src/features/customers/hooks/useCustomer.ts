// src/features/customers/hooks/useCustomer.ts
import { useQuery } from '@tanstack/react-query';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';

export function useCustomer(customerId: string | undefined) {
  return useQuery({
    queryKey: customerKeys.detail(customerId ?? ''),
    queryFn: () => getCustomerService().getCustomerById(customerId!),
    enabled: Boolean(customerId),
  });
}