import { appConfig } from '@/app/config/app.config';
import { mockCompanyService } from '@/features/companies/services/company.mock';
import { realCompanyService } from '@/features/companies/services/company.service';
import type { CompanyServiceContract } from '@/features/companies/types/company.types';

/**
 * Switches between real backend API and isolated mock adapter based on VITE_API_MODE.
 * Never falls back silently to mock data when API mode fails.
 */
export function getCompanyService(): CompanyServiceContract {
  return appConfig.apiMode === 'api' ? realCompanyService : mockCompanyService;
}