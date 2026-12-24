// src/features/dashboard/hooks/useDashboardStats.ts
import { useQuery } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/constants/dashboard.constants';
import { getDashboardService } from '@/features/dashboard/services/dashboard.adapter';

export function useDashboardStats() {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: () => getDashboardService().getDashboardStats(),
  });
}