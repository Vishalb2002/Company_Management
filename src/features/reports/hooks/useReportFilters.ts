// useReportFilters.ts
import { useCallback, useState } from 'react';
import type { FinancialPeriodPreset, ReportFilterState } from '@/features/reports/types/reports.types';
import { resolvePeriodRange } from '@/features/reports/utils/reports.utils';

const REF_DATE = '2026-12-22';

export function createDefaultReportFilters(): ReportFilterState {
  const range = resolvePeriodRange('THIS_MONTH', REF_DATE);
  return {
    companyId: 'ALL',
    period: 'THIS_MONTH',
    fromDate: range.fromDate,
    toDate: range.toDate,
    customerId: 'ALL',
    includeInactiveCompanies: true,
  };
}

export function useReportFilters() {
  const [filters, setFilters] = useState<ReportFilterState>(createDefaultReportFilters);

  const setCompanyId = useCallback((companyId: string) => {
    setFilters((prev) => ({ ...prev, companyId, customerId: 'ALL' }));
  }, []);

  const setPeriod = useCallback((period: FinancialPeriodPreset) => {
    setFilters((prev) => {
      if (period === 'CUSTOM') return { ...prev, period };
      const range = resolvePeriodRange(period, REF_DATE);
      return { ...prev, period, fromDate: range.fromDate, toDate: range.toDate };
    });
  }, []);

  const setCustomRange = useCallback((fromDate: string, toDate: string) => {
    setFilters((prev) => ({ ...prev, period: 'CUSTOM', fromDate, toDate }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(createDefaultReportFilters());
  }, []);

  return { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters };
}
