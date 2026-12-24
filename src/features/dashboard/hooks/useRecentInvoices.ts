// src/features/dashboard/hooks/useRecentInvoices.ts
import { useQuery } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/constants/dashboard.constants';
import { getDashboardService } from '@/features/dashboard/services/dashboard.adapter';

export function useRecentInvoices() {
  return useQuery({
    queryKey: dashboardKeys.recentInvoices(),
    queryFn: () => getDashboardService().getRecentInvoices(),
  });
}