

// src/features/customers/hooks/useCustomers.ts
import { useQuery } from '@tanstack/react-query';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';

export function useCustomers() {
  return useQuery({
    queryKey: customerKeys.lists(),
    queryFn: () => getCustomerService().getCustomers(),
  });
}