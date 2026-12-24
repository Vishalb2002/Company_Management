import { appConfig } from '@/app/config/app.config';
import { mockAuthService } from '@/features/auth/services/auth.mock';
import { realAuthService } from '@/features/auth/services/auth.service';
import type { AuthServiceContract } from '@/features/auth/types/auth.types';

/**
 * Selects between real backend API and mock adapter based on VITE_API_MODE.
 * Never falls back to mock authentication on failed real API calls.
 */
export function getAuthService(): AuthServiceContract {
  return appConfig.apiMode === 'api' ? realAuthService : mockAuthService;
}