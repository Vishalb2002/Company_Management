import { apiClient } from '@/lib/axios';
import { OUTSTANDING_ENDPOINTS } from '@/features/outstanding/constants/outstanding.constants';
import type {
  AgeingSummaryRow,
  CompanyAgeingBreakdown,
  CompanyOutstandingDetail,
  CompanyOutstandingRow,
  CustomerOutstandingDetail,
  CustomerOutstandingRow,
  OutstandingFilters,
  OutstandingInvoiceItem,
  OutstandingServiceContract,
  OutstandingSummaryMetrics,
} from '@/features/outstanding/types/outstanding.types';

export const realOutstandingService: OutstandingServiceContract = {
  async getOutstandingSummary(filters, referenceDate) {
    const { data } = await apiClient.get<OutstandingSummaryMetrics>(
      OUTSTANDING_ENDPOINTS.summary,
      { params: { ...filters, referenceDate } }
    );
    return data;
  },

  async getOutstandingInvoices(filters, referenceDate) {
    const { data } = await apiClient.get<OutstandingInvoiceItem[]>(
      OUTSTANDING_ENDPOINTS.invoices,
      { params: { ...filters, referenceDate } }
    );
    return Array.isArray(data) ? data : [];
  },

  async getOutstandingCustomers(filters, referenceDate) {
    const { data } = await apiClient.get<CustomerOutstandingRow[]>(
      OUTSTANDING_ENDPOINTS.customers,
      { params: { ...filters, referenceDate } }
    );
    return Array.isArray(data) ? data : [];
  },

  async getCompanyOutstandingRows(filters, referenceDate) {
    const { data } = await apiClient.get<CompanyOutstandingRow[]>(
      OUTSTANDING_ENDPOINTS.companies,
      { params: { ...filters, referenceDate } }
    );
    return Array.isArray(data) ? data : [];
  },

  async getCustomerOutstanding(customerCompanyAccountId, filters, referenceDate) {
    const { data } = await apiClient.get<CustomerOutstandingDetail>(
      OUTSTANDING_ENDPOINTS.customerDetails(customerCompanyAccountId),
      { params: { ...filters, referenceDate } }
    );
    return data;
  },

  async getCompanyOutstanding(companyId, filters, referenceDate) {
    const { data } = await apiClient.get<CompanyOutstandingDetail>(
      OUTSTANDING_ENDPOINTS.companyDetails(companyId),
      { params: { ...filters, referenceDate } }
    );
    return data;
  },

  async getAgeingSummary(filters, referenceDate) {
    const { data } = await apiClient.get<{
      overall: AgeingSummaryRow[];
      byCompany: CompanyAgeingBreakdown[];
    }>(OUTSTANDING_ENDPOINTS.ageing, { params: { ...filters, referenceDate } });
    return data;
  },

  async exportOutstandingReport(dataset, filters, referenceDate) {
    const { data } = await apiClient.get<{ filename: string; csv: string }>(
      OUTSTANDING_ENDPOINTS.exportReport,
      { params: { dataset, ...filters, referenceDate } }
    );
    return data;
  },
};
