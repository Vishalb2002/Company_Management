import { apiClient } from '@/lib/axios';
import { DASHBOARD_ENDPOINTS } from '@/features/dashboard/constants/dashboard.constants';
import type {
  CompanyOverviewItem,
  DashboardServiceContract,
  DashboardSummaryStats,
  OutstandingDueItem,
  RecentInvoiceItem,
  RecentPaymentItem,
} from '@/features/dashboard/types/dashboard.types';

export const realDashboardService: DashboardServiceContract = {
  async getDashboardStats(): Promise<DashboardSummaryStats> {
    const { data } = await apiClient.get<DashboardSummaryStats>(DASHBOARD_ENDPOINTS.stats);
    return data;
  },

  async getCompanyOverview(): Promise<CompanyOverviewItem[]> {
    const { data } = await apiClient.get<CompanyOverviewItem[]>(
      DASHBOARD_ENDPOINTS.companyOverview
    );
    return Array.isArray(data) ? data : [];
  },

  async getRecentInvoices(): Promise<RecentInvoiceItem[]> {
    const { data } = await apiClient.get<RecentInvoiceItem[]>(DASHBOARD_ENDPOINTS.recentInvoices);
    return Array.isArray(data) ? data : [];
  },

  async getRecentPayments(): Promise<RecentPaymentItem[]> {
    const { data } = await apiClient.get<RecentPaymentItem[]>(DASHBOARD_ENDPOINTS.recentPayments);
    return Array.isArray(data) ? data : [];
  },

  async getOutstandingDues(): Promise<OutstandingDueItem[]> {
    const { data } = await apiClient.get<OutstandingDueItem[]>(
      DASHBOARD_ENDPOINTS.outstandingDues
    );
    return Array.isArray(data) ? data : [];
  },
};