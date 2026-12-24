// src/features/companies/hooks/useCompanies.ts
import { useQuery } from '@tanstack/react-query';
import { companyKeys } from '@/features/companies/constants/company.constants';
import { getCompanyService } from '@/features/companies/services/company.adapter';

export function useCompanies() {
  return useQuery({
    queryKey: companyKeys.lists(),
    queryFn: () => getCompanyService().getCompanies(),
  });
}