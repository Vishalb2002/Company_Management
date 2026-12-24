import { apiClient } from '@/lib/axios';
import { REPORTS_ENDPOINTS } from '@/features/reports/constants/reports.constants';
import type {
  CompanyPerformanceRow,
  CustomerPerformanceRow,
  InvoiceReportData,
  PaymentReportData,
  ReceivablesReportData,
  ReportExportType,
  ReportFilterState,
  ReportsOverviewPayload,
  ReportsServiceContract,
  SalesReportData,
  TaxReportData,
} from '@/features/reports/types/reports.types';

export const realReportsService: ReportsServiceContract = {
  async getReportsOverview(filters, refDate) {
    const { data } = await apiClient.get<ReportsOverviewPayload>(REPORTS_ENDPOINTS.overview, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getSalesReport(filters, refDate) {
    const { data } = await apiClient.get<SalesReportData>(REPORTS_ENDPOINTS.sales, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getPaymentReport(filters, refDate) {
    const { data } = await apiClient.get<PaymentReportData>(REPORTS_ENDPOINTS.payments, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getReceivablesReport(filters, refDate) {
    const { data } = await apiClient.get<ReceivablesReportData>(REPORTS_ENDPOINTS.receivables, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getCompanyPerformanceReport(filters, refDate) {
    const { data } = await apiClient.get<CompanyPerformanceRow[]>(REPORTS_ENDPOINTS.companies, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getCustomerPerformanceReport(filters, refDate) {
    const { data } = await apiClient.get<CustomerPerformanceRow[]>(REPORTS_ENDPOINTS.customers, {
      params: { ...filters, refDate },
    });
    return data;
  },
  async getInvoiceReport(filters) {
    const { data } = await apiClient.get<InvoiceReportData>(REPORTS_ENDPOINTS.invoices, {
      params: filters,
    });
    return data;
  },
  async getTaxReport(filters) {
    const { data } = await apiClient.get<TaxReportData>(REPORTS_ENDPOINTS.tax, {
      params: filters,
    });
    return data;
  },
  async exportReport(reportType, filters, refDate) {
    const { data } = await apiClient.get<{ filename: string; csv: string }>(
      REPORTS_ENDPOINTS.exportReport,
      { params: { reportType, ...filters, refDate } }
    );
    return data;
  },
};
