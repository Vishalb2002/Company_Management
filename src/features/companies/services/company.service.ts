import { apiClient } from '@/lib/axios';
import { COMPANY_ENDPOINTS } from '@/features/companies/constants/company.constants';
import { normalizeCompanyCode, normalizeGstin } from '@/features/companies/utils/company.utils';
import type {
  CompanyRecord,
  CompanyServiceContract,
  CreateCompanyPayload,
  UpdateCompanyPayload,
  UpdateCompanyStatusPayload,
} from '@/features/companies/types/company.types';

export const realCompanyService: CompanyServiceContract = {
  async getCompanies(): Promise<CompanyRecord[]> {
    const { data } = await apiClient.get<CompanyRecord[] | { companies?: CompanyRecord[] }>(
      COMPANY_ENDPOINTS.base
    );
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.companies) ? data.companies : [];
  },

  async getCompanyById(companyId: string): Promise<CompanyRecord> {
    const { data } = await apiClient.get<CompanyRecord | { company: CompanyRecord }>(
      COMPANY_ENDPOINTS.byId(companyId)
    );
    if ('company' in data && data.company) {
      return data.company;
    }
    return data as CompanyRecord;
  },

  async createCompany(payload: CreateCompanyPayload): Promise<CompanyRecord> {
    const sanitized: CreateCompanyPayload = {
      ...payload,
      companyName: payload.companyName.trim(),
      companyCode: normalizeCompanyCode(payload.companyCode),
      legalBusinessName: payload.legalBusinessName.trim(),
      gst: {
        ...payload.gst,
        gstin: payload.gst.gstRegistered ? normalizeGstin(payload.gst.gstin) : undefined,
        defaultGstInvoicePreference: payload.gst.gstRegistered
          ? payload.gst.defaultGstInvoicePreference
          : false,
      },
    };

    const { data } = await apiClient.post<CompanyRecord | { company: CompanyRecord }>(
      COMPANY_ENDPOINTS.base,
      sanitized
    );
    if ('company' in data && data.company) {
      return data.company;
    }
    return data as CompanyRecord;
  },

  async updateCompany(companyId: string, payload: UpdateCompanyPayload): Promise<CompanyRecord> {
    const sanitized: UpdateCompanyPayload = {
      ...payload,
      companyName: payload.companyName.trim(),
      legalBusinessName: payload.legalBusinessName.trim(),
      gst: {
        ...payload.gst,
        gstin: payload.gst.gstRegistered ? normalizeGstin(payload.gst.gstin) : undefined,
        defaultGstInvoicePreference: payload.gst.gstRegistered
          ? payload.gst.defaultGstInvoicePreference
          : false,
      },
    };

    const { data } = await apiClient.put<CompanyRecord | { company: CompanyRecord }>(
      COMPANY_ENDPOINTS.byId(companyId),
      sanitized
    );
    if ('company' in data && data.company) {
      return data.company;
    }
    return data as CompanyRecord;
  },

  async updateCompanyStatus(payload: UpdateCompanyStatusPayload): Promise<CompanyRecord> {
    const { data } = await apiClient.patch<CompanyRecord | { company: CompanyRecord }>(
      COMPANY_ENDPOINTS.status(payload.companyId),
      { status: payload.status }
    );
    if ('company' in data && data.company) {
      return data.company;
    }
    return data as CompanyRecord;
  },
};