import { appConfig } from '@/app/config/app.config';
import { mockCustomerService } from '@/features/customers/services/customer.mock';
import { realCustomerService } from '@/features/customers/services/customer.service';
import type { CustomerServiceContract } from '@/features/customers/types/customer.types';

/**
 * Selects real API or mock service based on VITE_API_MODE.
 * Never falls back silently to mock data in API mode.
 */
export function getCustomerService(): CustomerServiceContract {
  return appConfig.apiMode === 'api' ? realCustomerService : mockCustomerService;
}