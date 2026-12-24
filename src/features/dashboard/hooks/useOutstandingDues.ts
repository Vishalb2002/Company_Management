// src/features/dashboard/hooks/useOutstandingDues.ts
import { useQuery } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/constants/dashboard.constants';
import { getDashboardService } from '@/features/dashboard/services/dashboard.adapter';

export function useOutstandingDues() {
  return useQuery({
    queryKey: dashboardKeys.outstandingDues(),
    queryFn: () => getDashboardService().getOutstandingDues(),
  });
}