// src/features/companies/hooks/useCreateCompany.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { companyKeys } from '@/features/companies/constants/company.constants';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import type { CreateCompanyPayload } from '@/features/companies/types/company.types';

export function useCreateCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCompanyPayload) => getCompanyService().createCompany(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(companyKeys.detail(created.companyId), created);
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
    onError: (error) => normalizeApiError(error),
  });
}