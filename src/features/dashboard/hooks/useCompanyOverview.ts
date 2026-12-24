// src/features/dashboard/hooks/useCompanyOverview.ts
import { useQuery } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/constants/dashboard.constants';
import { getDashboardService } from '@/features/dashboard/services/dashboard.adapter';

export function useCompanyOverview() {
  return useQuery({
    queryKey: dashboardKeys.companyOverview(),
    queryFn: () => getDashboardService().getCompanyOverview(),
  });
}