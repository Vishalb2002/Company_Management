// src/features/customers/hooks/useManageCustomerCompany.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { customerKeys } from '@/features/customers/constants/customer.constants';
import { getCustomerService } from '@/features/customers/services/customer.adapter';
import type {
  AddCompanyAssociationPayload,
  UpdateCompanyAssociationPayload,
} from '@/features/customers/types/customer.types';

export function useAddCompanyAssociation(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<AddCompanyAssociationPayload, 'customerId'>) =>
      getCustomerService().addCompanyAssociation({ ...payload, customerId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.companies(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
    onError: (error) => normalizeApiError(error),
  });
}

export function useUpdateCompanyAssociation(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCompanyAssociationPayload) =>
      getCustomerService().updateCompanyAssociation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.companies(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
    onError: (error) => normalizeApiError(error),
  });
}

export function useRemoveCompanyAssociation(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (associationId: string) =>
      getCustomerService().removeCompanyAssociation(associationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.companies(customerId) });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
    onError: (error) => normalizeApiError(error),
  });
}