// ReportsDashboardPage.tsx
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { REPORTS_ROUTES } from '@/features/reports/constants/reports.constants';
import { useReportFilters } from '@/features/reports/hooks/useReportFilters';
import { useReportsOverview } from '@/features/reports/hooks/useReportsQueries';
import { getReportsService } from '@/features/reports/services/reports.adapter';
import { downloadReportCsv, formatReportCurrency } from '@/features/reports/utils/reports.utils';
import { ReportFilterBar } from '@/features/reports/components/ReportFilterBar';
import type { PeriodComparisonMetric, ReportExportType } from '@/features/reports/types/reports.types';

function MetricCard({
  label,
  metric,
  currency,
  isCount = false,
}: {
  label: string;
  metric: PeriodComparisonMetric;
  currency: string;
  isCount?: boolean;
}) {
  const fmt = (v: number) => (isCount ? String(v) : formatReportCurrency(v, currency));
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1.5 text-xl font-bold text-slate-900">{fmt(metric.current)}</p>
      <p className="mt-1 text-[11px] text-slate-500">
        Prev: {fmt(metric.previous)}{' '}
        {metric.deltaPercent !== null ? `(${metric.deltaPercent >= 0 ? '+' : ''}${metric.deltaPercent}%)` : '(N/A)'}
      </p>
    </div>
  );
}

export function ReportsDashboardPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } =
    useReportFilters();
  const { data, isLoading } = useReportsOverview(filters, '2026-12-22');

  const companies = useMemo(
    () =>
      (data?.companies ?? []).map((c) => ({
        companyId: c.companyId,
        companyName: c.companyName,
      })),
    [data?.companies]
  );

  const handleExport = async (type: ReportExportType) => {
    const res = await getReportsService().exportReport(type, filters, '2026-12-22');
    downloadReportCsv(res.filename, res.csv);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-lg font-bold text-slate-900">Reports &amp; Analytics</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Consolidated and company-isolated reporting across sales, collections, receivables, and tax.
        </p>
      </div>

      <ReportFilterBar
        filters={filters}
        companies={companies}
        exportType="OVERVIEW"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(includeInactiveCompanies) =>
          setFilters((p) => ({ ...p, includeInactiveCompanies }))
        }
        onClear={clearFilters}
        onExportCsv={(t) => void handleExport(t)}
      />

      {isLoading || !data ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
          Calculating reports...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
            <MetricCard label="Total Sales" metric={data.overview.totalSales} currency={data.overview.currency} />
            <MetricCard label="Payments Received" metric={data.overview.totalPaymentsReceived} currency={data.overview.currency} />
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
              <p className="text-[11px] font-semibold uppercase text-indigo-700">Total Outstanding</p>
              <p className="mt-1.5 text-xl font-bold text-slate-900">
                {formatReportCurrency(data.overview.totalOutstanding, data.overview.currency)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Point-in-time balance</p>
            </div>
            <MetricCard label="Issued Invoices" metric={data.overview.totalInvoices} currency={data.overview.currency} isCount />
            <MetricCard label="Active Customers" metric={data.overview.customersWithTransactions} currency={data.overview.currency} isCount />
            <MetricCard label="Avg Invoice Value" metric={data.overview.averageInvoiceValue} currency={data.overview.currency} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Company Performance</h2>
                <Link to={REPORTS_ROUTES.companies} className="text-xs font-medium text-indigo-600 hover:underline">
                  Full report
                </Link>
              </div>
              <ul className="mt-3 divide-y divide-slate-100 text-xs">
                {data.companies.map((c) => (
                  <li key={c.companyId} className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-slate-900">{c.companyName}</span>
                    <span>Sales: {formatReportCurrency(c.totalSales)}</span>
                    <span className="text-emerald-700">Paid: {formatReportCurrency(c.totalCollections)}</span>
                    <span className="font-semibold">Due: {formatReportCurrency(c.outstandingReceivables)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Tax Summary (Issued GST)</h2>
                <Link to={REPORTS_ROUTES.tax} className="text-xs font-medium text-indigo-600 hover:underline">
                  GST report
                </Link>
              </div>
              <p className="mt-2 text-xs text-slate-500">{data.tax.disclaimer}</p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-slate-500">Taxable Value</dt>
                  <dd className="mt-0.5 font-bold">{formatReportCurrency(data.tax.taxableValue)}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-slate-500">Total GST Charged</dt>
                  <dd className="mt-0.5 font-bold">{formatReportCurrency(data.tax.totalGstChargedOnIssuedInvoices)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
