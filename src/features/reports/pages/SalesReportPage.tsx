// SalesReportPage.tsx, PaymentReportPage.tsx, ReceivablesReportPage.tsx, CompanyReportPage.tsx, CustomerReportPage.tsx, InvoiceReportPage.tsx, TaxReportPage.tsx
import { Link } from 'react-router-dom';
import { useReportFilters } from '@/features/reports/hooks/useReportFilters';
import {
  useCompanyReport,
  useCustomerReport,
  useInvoiceReport,
  usePaymentReport,
  useReceivablesReport,
  useSalesReport,
  useTaxReport,
} from '@/features/reports/hooks/useReportsQueries';
import { ReportFilterBar } from '@/features/reports/components/ReportFilterBar';
import { formatReportCurrency } from '@/features/reports/utils/reports.utils';
import { getReportsService } from '@/features/reports/services/reports.adapter';
import { downloadReportCsv } from '@/features/reports/utils/reports.utils';

export function SalesReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data } = useSalesReport(filters, '2026-12-22');

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="SALES"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      {data && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap justify-between gap-2 text-xs">
            <span>Total Sales: <strong>{formatReportCurrency(data.totalSales)}</strong></span>
            <span>Issued Invoices: <strong>{data.issuedInvoiceCount}</strong></span>
            <span>Avg Value: <strong>{formatReportCurrency(data.averageInvoiceValue)}</strong></span>
            <span className="text-slate-500">{data.includesGstLabel}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Invoice #</th>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Company</th>
                  <th className="px-3 py-2 text-left">Customer</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-3 py-2 font-mono">
                      <Link to={`/dashboard/invoices/${inv.id}`} className="text-indigo-600 hover:underline">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{inv.invoiceDate}</td>
                    <td className="px-3 py-2">{inv.companyName}</td>
                    <td className="px-3 py-2">{inv.customerName}</td>
                    <td className="px-3 py-2 text-right font-semibold">{formatReportCurrency(inv.grandTotal)}</td>
                    <td className="px-3 py-2">{inv.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function PaymentReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data } = usePaymentReport(filters, '2026-12-22');

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="PAYMENTS"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      {data && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-xs">
          <div className="flex flex-wrap gap-6">
            <span>Recognized: <strong>{formatReportCurrency(data.totalPaymentsReceived)}</strong></span>
            <span>Pending Cheques: <strong>{formatReportCurrency(data.pendingChequeAmount)}</strong></span>
            <span>Bounced: <strong>{formatReportCurrency(data.bouncedAmount)}</strong></span>
            <span>Reversed: <strong>{formatReportCurrency(data.reversedAmount)}</strong></span>
          </div>
          <ul className="divide-y divide-slate-100">
            {data.payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <Link to={`/dashboard/payments/${p.id}`} className="font-mono text-indigo-600 hover:underline">
                  {p.paymentReference}
                </Link>
                <span>{p.companyName}</span>
                <span>{p.method} · {p.status}</span>
                <span className="font-semibold">{formatReportCurrency(p.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ReceivablesReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data } = useReceivablesReport(filters, '2026-12-22');

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="RECEIVABLES"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      {data && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-xs">
          <div className="flex flex-wrap gap-6">
            <span>Total Outstanding: <strong>{formatReportCurrency(data.totalOutstanding)}</strong></span>
            <span>Overdue: <strong className="text-rose-700">{formatReportCurrency(data.totalOverdue)}</strong></span>
            <span>Not Yet Due: <strong className="text-emerald-700">{formatReportCurrency(data.notYetDueAmount)}</strong></span>
          </div>
          <div className="grid gap-2 sm:grid-cols-5">
            {data.ageingOverall.map((b) => (
              <div key={b.bucket} className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">{b.label}</p>
                <p className="mt-1 font-bold">{formatReportCurrency(b.outstandingAmount)}</p>
                <p className="text-[10px] text-slate-400">{b.invoiceCount} invoice(s)</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CompanyReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data = [] } = useCompanyReport(filters, '2026-12-22');

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={data.map((c) => ({ companyId: c.companyId, companyName: c.companyName }))}
        exportType="COMPANIES"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-right">Sales</th>
              <th className="px-4 py-3 text-right">Collections</th>
              <th className="px-4 py-3 text-right">Outstanding</th>
              <th className="px-4 py-3 text-right">Collection Ratio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((c) => (
              <tr key={c.companyId}>
                <td className="px-4 py-3 font-semibold">
                  <Link to={`/dashboard/companies/${c.companyId}`} className="text-indigo-600 hover:underline">
                    {c.companyName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right">{formatReportCurrency(c.totalSales)}</td>
                <td className="px-4 py-3 text-right text-emerald-700">{formatReportCurrency(c.totalCollections)}</td>
                <td className="px-4 py-3 text-right font-bold">{formatReportCurrency(c.outstandingReceivables)}</td>
                <td className="px-4 py-3 text-right">
                  {c.collectionRatioPercent === null ? 'N/A' : `${c.collectionRatioPercent}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomerReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data = [] } = useCustomerReport(filters, '2026-12-22');

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="CUSTOMERS"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Global ID</th>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Company Customer ID</th>
              <th className="px-4 py-3 text-right">Total Sales</th>
              <th className="px-4 py-3 text-right">Total Paid</th>
              <th className="px-4 py-3 text-right">Outstanding</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((r) => (
              <tr key={`${r.companyId}::${r.customerId}`}>
                <td className="px-4 py-3 font-semibold">
                  <Link to={`/dashboard/customers/${r.customerId}`} className="text-indigo-600 hover:underline">
                    {r.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono">{r.globalCustomerCode}</td>
                <td className="px-4 py-3">{r.companyName}</td>
                <td className="px-4 py-3 font-mono text-indigo-700">{r.companyCustomerCode}</td>
                <td className="px-4 py-3 text-right">{formatReportCurrency(r.totalSales)}</td>
                <td className="px-4 py-3 text-right text-emerald-700">{formatReportCurrency(r.totalPaid)}</td>
                <td className="px-4 py-3 text-right font-bold">{formatReportCurrency(r.outstanding)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InvoiceReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data } = useInvoiceReport(filters);

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="INVOICES"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      {data && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs sm:grid-cols-4">
          <div>Total: <strong>{data.totalInvoices}</strong></div>
          <div>Draft: <strong>{data.draftCount}</strong></div>
          <div>Issued: <strong>{data.issuedCount}</strong></div>
          <div>Paid: <strong>{data.paidCount}</strong></div>
          <div>Partially Paid: <strong>{data.partiallyPaidCount}</strong></div>
          <div>Overdue: <strong>{data.overdueCount}</strong></div>
          <div>Cancelled: <strong>{data.cancelledCount}</strong></div>
          <div>Avg Value: <strong>{formatReportCurrency(data.averageInvoiceValue)}</strong></div>
        </div>
      )}
    </div>
  );
}

export function TaxReportPage() {
  const { filters, setFilters, setCompanyId, setPeriod, setCustomRange, clearFilters } = useReportFilters();
  const { data } = useTaxReport(filters);

  return (
    <div className="space-y-5 text-left">
      <ReportFilterBar
        filters={filters}
        companies={[]}
        exportType="TAX"
        onCompanyChange={setCompanyId}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onToggleInactive={(v) => setFilters((p) => ({ ...p, includeInactiveCompanies: v }))}
        onClear={clearFilters}
        onExportCsv={async (t) => {
          const r = await getReportsService().exportReport(t, filters, '2026-12-22');
          downloadReportCsv(r.filename, r.csv);
        }}
      />
      {data && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-xs">
          <p className="text-amber-800">{data.disclaimer}</p>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">Taxable: <strong>{formatReportCurrency(data.taxableValue)}</strong></div>
            <div className="rounded-xl bg-slate-50 p-3">CGST: <strong>{formatReportCurrency(data.cgst)}</strong></div>
            <div className="rounded-xl bg-slate-50 p-3">SGST: <strong>{formatReportCurrency(data.sgst)}</strong></div>
            <div className="rounded-xl bg-slate-50 p-3">IGST: <strong>{formatReportCurrency(data.igst)}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}
