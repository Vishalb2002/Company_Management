// src/features/companies/hooks/useUpdateCompany.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { companyKeys } from '@/features/companies/constants/company.constants';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import type { UpdateCompanyPayload } from '@/features/companies/types/company.types';

export function useUpdateCompany(companyId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCompanyPayload) =>
      getCompanyService().updateCompany(companyId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(companyKeys.detail(updated.companyId), updated);
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: companyKeys.detail(updated.companyId) });
    },
    onError: (error) => normalizeApiError(error),
  });
}