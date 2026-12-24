import { appConfig } from '@/app/config/app.config';
import { mockDashboardService } from '@/features/dashboard/services/dashboard.mock';
import { realDashboardService } from '@/features/dashboard/services/dashboard.service';
import type { DashboardServiceContract } from '@/features/dashboard/types/dashboard.types';

/**
 * Selects real API or mock implementation based on VITE_API_MODE.
 * Never falls back silently to mock data when API mode is active.
 */
export function getDashboardService(): DashboardServiceContract {
  return appConfig.apiMode === 'api' ? realDashboardService : mockDashboardService;
}