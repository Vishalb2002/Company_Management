// useReportsQueries.ts
import { useQuery } from '@tanstack/react-query';
import { reportKeys } from '@/features/reports/constants/reports.constants';
import { getReportsService } from '@/features/reports/services/reports.adapter';
import type { ReportFilterState } from '@/features/reports/types/reports.types';

export function useReportsOverview(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.overview(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getReportsOverview(filters, refDate),
  });
}

export function useSalesReport(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.sales(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getSalesReport(filters, refDate),
  });
}

export function usePaymentReport(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.payments(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getPaymentReport(filters, refDate),
  });
}

export function useReceivablesReport(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.receivables(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getReceivablesReport(filters, refDate),
  });
}

export function useCompanyReport(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.companies(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getCompanyPerformanceReport(filters, refDate),
  });
}

export function useCustomerReport(filters: ReportFilterState, refDate?: string) {
  return useQuery({
    queryKey: reportKeys.customers(filters as unknown as Record<string, unknown>, refDate),
    queryFn: () => getReportsService().getCustomerPerformanceReport(filters, refDate),
  });
}

export function useInvoiceReport(filters: ReportFilterState) {
  return useQuery({
    queryKey: reportKeys.invoices(filters as unknown as Record<string, unknown>),
    queryFn: () => getReportsService().getInvoiceReport(filters),
  });
}

export function useTaxReport(filters: ReportFilterState) {
  return useQuery({
    queryKey: reportKeys.tax(filters as unknown as Record<string, unknown>),
    queryFn: () => getReportsService().getTaxReport(filters),
  });
}
