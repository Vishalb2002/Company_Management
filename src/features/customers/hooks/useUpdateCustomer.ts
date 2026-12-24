// src/features/customers/hooks/useUpdateCustomer.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';
import type { UpdateCustomerPayload } from '@/features/customers/types/customer.types';

export function useUpdateCustomer(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerPayload) =>
      getCustomerService().updateCustomer(customerId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(customerKeys.detail(updated.customer.id), updated);
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(updated.customer.id) });
    },
    onError: (error) => normalizeApiError(error),
  });
}