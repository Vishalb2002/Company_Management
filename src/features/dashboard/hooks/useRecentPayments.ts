// src/features/dashboard/hooks/useRecentPayments.ts
import { useQuery } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/constants/dashboard.constants';
import { getDashboardService } from '@/features/dashboard/services/dashboard.adapter';

export function useRecentPayments() {
  return useQuery({
    queryKey: dashboardKeys.recentPayments(),
    queryFn: () => getDashboardService().getRecentPayments(),
  });
}