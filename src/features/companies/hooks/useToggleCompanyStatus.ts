// src/features/companies/hooks/useToggleCompanyStatus.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { companyKeys } from '@/features/companies/constants/company.constants';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import type { UpdateCompanyStatusPayload } from '@/features/companies/types/company.types';

export function useToggleCompanyStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCompanyStatusPayload) =>
      getCompanyService().updateCompanyStatus(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(companyKeys.detail(updated.companyId), updated);
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: companyKeys.detail(updated.companyId) });
    },
    onError: (error) => normalizeApiError(error),
  });
}