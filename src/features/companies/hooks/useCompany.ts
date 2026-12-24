// src/features/companies/hooks/useCompany.ts
import { useQuery } from '@tanstack/react-query';
import { companyKeys } from '@/features/companies/constants/company.constants';
import { getCompanyService } from '@/features/companies/services/company.adapter';

export function useCompany(companyId: string | undefined) {
  return useQuery({
    queryKey: companyKeys.detail(companyId ?? ''),
    queryFn: () => getCompanyService().getCompanyById(companyId!),
    enabled: Boolean(companyId),
  });
}