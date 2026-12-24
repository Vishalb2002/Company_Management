import { appConfig } from '@/app/config/app.config';
import { mockReportsService } from '@/features/reports/services/reports.mock';
import { realReportsService } from '@/features/reports/services/reports.service';
import type { ReportsServiceContract } from '@/features/reports/types/reports.types';

export function getReportsService(): ReportsServiceContract {
  return appConfig.apiMode === 'api' ? realReportsService : mockReportsService;
}
