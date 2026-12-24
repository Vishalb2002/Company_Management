// src/features/customers/hooks/useCreateCustomer.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';
import type { CreateCustomerPayload } from '@/features/customers/types/customer.types';

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCustomerPayload) => getCustomerService().createCustomer(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(customerKeys.detail(created.customer.id), created);
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
    onError: (error) => normalizeApiError(error),
  });
}