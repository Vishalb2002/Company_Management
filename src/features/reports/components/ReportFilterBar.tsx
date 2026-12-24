import { Link, useLocation } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import {
  FINANCIAL_PERIOD_OPTIONS,
  REPORTS_ROUTES,
} from '@/features/reports/constants/reports.constants';
import type {
  FinancialPeriodPreset,
  ReportExportType,
  ReportFilterState,
} from '@/features/reports/types/reports.types';

interface ReportFilterBarProps {
  filters: ReportFilterState;
  companies: ReadonlyArray<{ companyId: string; companyName: string }>;
  exportType: ReportExportType;
  onCompanyChange: (companyId: string) => void;
  onPeriodChange: (period: FinancialPeriodPreset) => void;
  onCustomRangeChange: (fromDate: string, toDate: string) => void;
  onToggleInactive: (include: boolean) => void;
  onClear: () => void;
  onExportCsv: (type: ReportExportType) => void;
}

const NAV_ITEMS: ReadonlyArray<{ label: string; to: string }> = [
  { label: 'Overview', to: REPORTS_ROUTES.dashboard },
  { label: 'Sales', to: REPORTS_ROUTES.sales },
  { label: 'Payments', to: REPORTS_ROUTES.payments },
  { label: 'Receivables', to: REPORTS_ROUTES.receivables },
  { label: 'Companies', to: REPORTS_ROUTES.companies },
  { label: 'Customers', to: REPORTS_ROUTES.customers },
  { label: 'Invoices', to: REPORTS_ROUTES.invoices },
  { label: 'Tax / GST', to: REPORTS_ROUTES.tax },
];

export function ReportFilterBar({
  filters,
  companies,
  exportType,
  onCompanyChange,
  onPeriodChange,
  onCustomRangeChange,
  onToggleInactive,
  onClear,
  onExportCsv,
}: ReportFilterBarProps) {
  const { pathname } = useLocation();

  return (
    <div className="space-y-3 print:hidden">
      <nav className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <select
          value={filters.companyId}
          onChange={(e) => onCompanyChange(e.target.value)}
          aria-label="Company scope"
          className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
        >
          <option value="ALL">All Companies (Consolidated)</option>
          {companies.map((c) => (
            <option key={c.companyId} value={c.companyId}>
              {c.companyName}
            </option>
          ))}
        </select>

        <select
          value={filters.period}
          onChange={(e) => onPeriodChange(e.target.value as FinancialPeriodPreset)}
          aria-label="Financial period"
          className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
        >
          {FINANCIAL_PERIOD_OPTIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.fromDate}
          onChange={(e) => onCustomRangeChange(e.target.value, filters.toDate)}
          aria-label="From date"
          className="h-9.5 rounded-xl border border-slate-300 px-2.5 text-xs"
        />

        <input
          type="date"
          value={filters.toDate}
          onChange={(e) => onCustomRangeChange(filters.fromDate, e.target.value)}
          aria-label="To date"
          className="h-9.5 rounded-xl border border-slate-300 px-2.5 text-xs"
        />

        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={filters.includeInactiveCompanies}
            onChange={(e) => onToggleInactive(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Include Inactive Co.</span>
        </label>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClear}
            className="h-9.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => onExportCsv(exportType)}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
