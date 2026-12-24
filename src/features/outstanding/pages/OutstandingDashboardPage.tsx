import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { OUTSTANDING_ROUTES } from '@/features/outstanding/constants/outstanding.constants';
import {
  useCompanyOutstandingRows,
  useOutstandingSummary,
} from '@/features/outstanding/hooks/useOutstanding';
import { useOutstandingInvoices } from '@/features/outstanding/hooks/useOutstandingInvoices';
import { useOutstandingCustomers } from '@/features/outstanding/hooks/useOutstandingCustomers';
import { useAgeingSummary } from '@/features/outstanding/hooks/useAgeingSummary';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import { triggerCsvDownload, formatMoney } from '@/features/outstanding/utils/outstanding.utils';
import { OutstandingFilters } from '@/features/outstanding/components/OutstandingFilters';
import {
  CompanyOutstandingTable,
  CustomerOutstandingTable,
  OutstandingInvoicesTable,
} from '@/features/outstanding/components/OutstandingTable';
import { AgeingSummary } from '@/features/outstanding/components/AgeingSummary';
import type { OutstandingFilters as FilterState } from '@/features/outstanding/types/outstanding.types';

const INITIAL_FILTERS: FilterState = {
  companyId: 'ALL',
  customerId: 'ALL',
  ageingBucket: 'ALL',
  status: 'ALL',
  companyVisibility: 'ALL',
  search: '',
};

export function OutstandingDashboardPage() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  const { data: summary } = useOutstandingSummary(filters);
  const { data: companies = [] } = useCompanyOutstandingRows(filters);
  const { data: customers = [] } = useOutstandingCustomers(filters);
  const { data: invoices = [], isLoading } = useOutstandingInvoices(filters);
  const { data: ageing } = useAgeingSummary(filters);

  const companyOptions = useMemo(
    () => companies.map((c) => ({ id: c.companyId, label: c.companyName })),
    [companies]
  );

  const customerOptions = useMemo(() => {
    const map = new Map<string, string>();
    customers.forEach((c) =>
      map.set(c.customerId, `${c.customerName} (${c.globalCustomerCode})`)
    );
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [customers]);

  const handleExport = async (dataset: 'invoices' | 'customers' | 'companies') => {
    const report = await getOutstandingService().exportOutstandingReport(dataset, filters);
    triggerCsvDownload(report.filename, report.csv);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Outstanding Dues Overview</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Company-isolated receivables, overdue ageing, and active payment status recognition.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => void handleExport('invoices')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Invoices CSV</span>
          </button>
          <button
            type="button"
            onClick={() => void handleExport('customers')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Customers CSV</span>
          </button>
          <button
            type="button"
            onClick={() => void handleExport('companies')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Companies CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Total Outstanding</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {formatMoney(summary?.totalOutstanding ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
          <p className="text-[11px] font-semibold uppercase text-rose-700">Total Overdue</p>
          <p className="mt-1.5 text-xl font-bold text-rose-700">
            {formatMoney(summary?.totalOverdue ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <p className="text-[11px] font-semibold uppercase text-emerald-700">Not Yet Due</p>
          <p className="mt-1.5 text-xl font-bold text-emerald-700">
            {formatMoney(summary?.notYetDue ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            Partially Paid Invoices
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {summary?.partiallyPaidInvoicesCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            Fully Unpaid Invoices
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {summary?.fullyUnpaidInvoicesCount ?? 0}
          </p>
        </div>
      </div>

      <OutstandingFilters
        filters={filters}
        companies={companyOptions}
        customers={customerOptions}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
      />

      {ageing && (
        <AgeingSummary overall={ageing.overall} byCompany={ageing.byCompany} currency="INR" />
      )}

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Company-Wise Outstanding</h2>
        </div>
        <CompanyOutstandingTable rows={companies} />
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Customer-Wise Outstanding</h2>
          <Link
            to={OUTSTANDING_ROUTES.customers}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Open full customer view
          </Link>
        </div>
        <CustomerOutstandingTable rows={customers} />
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Outstanding Invoices</h2>
          <Link
            to={OUTSTANDING_ROUTES.invoices}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Open full invoice view
          </Link>
        </div>
        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
            Loading outstanding invoices...
          </div>
        ) : (
          <OutstandingInvoicesTable rows={invoices} />
        )}
      </section>
    </div>
  );
}
