import { appConfig } from '@/app/config/app.config';
import { mockOutstandingService } from '@/features/outstanding/services/outstanding.mock';
import { realOutstandingService } from '@/features/outstanding/services/outstanding.service';
import type { OutstandingServiceContract } from '@/features/outstanding/types/outstanding.types';

export function getOutstandingService(): OutstandingServiceContract {
  return appConfig.apiMode === 'api' ? realOutstandingService : mockOutstandingService;
}
