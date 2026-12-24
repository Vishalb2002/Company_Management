import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Plus } from 'lucide-react';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { usePayments } from '@/features/payments/hooks/usePayments';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { PaymentSummaryCards } from '@/features/payments/components/PaymentSummaryCards';
import {
  PaymentFilters,
  type PaymentFilterValues,
} from '@/features/payments/components/PaymentFilters';
import { PaymentTable } from '@/features/payments/components/PaymentTable';

type SortField = 'paymentDate' | 'amount' | 'paymentReference' | 'customerName';
type SortDirection = 'asc' | 'desc';

const INITIAL_FILTERS: PaymentFilterValues = {
  search: '',
  companyId: 'ALL',
  method: 'ALL',
  status: 'ALL',
  fromDate: '',
  toDate: '',
};

const PAGE_SIZE = 10;

export function PaymentListPage() {
  const { data: payments = [], isLoading, isError, error, refetch } = usePayments();
  const { data: companies = [] } = useCompanies();

  const [filters, setFilters] = useState<PaymentFilterValues>(INITIAL_FILTERS);
  const [sortField, setSortField] = useState<SortField>('paymentDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);

  const companyOptions = useMemo(
    () =>
      companies.map((c) => ({
        companyId: c.companyId,
        companyName: c.companyName,
      })),
    [companies]
  );

  const filteredAndSorted = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const filtered = payments.filter((p) => {
      if (filters.companyId !== 'ALL' && p.companyId !== filters.companyId) return false;
      if (filters.method !== 'ALL' && p.method !== filters.method) return false;
      if (filters.status !== 'ALL' && p.status !== filters.status) return false;
      if (filters.fromDate && p.paymentDate < filters.fromDate) return false;
      if (filters.toDate && p.paymentDate > filters.toDate) return false;

      if (q) {
        const matchesRef = p.paymentReference.toLowerCase().includes(q);
        const matchesCustomer = p.customerName.toLowerCase().includes(q);
        const matchesInvoice = p.invoiceNumber.toLowerCase().includes(q);
        if (!matchesRef && !matchesCustomer && !matchesInvoice) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'amount') {
        cmp = a.amount - b.amount;
      } else {
        cmp = String(a[sortField]).localeCompare(String(b[sortField]));
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [payments, filters, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPayments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const handleFiltersChange = (next: PaymentFilterValues) => {
    setFilters(next);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="text-left">
          <h1 className="text-lg font-bold text-slate-900">Payments</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Track recorded receipts, cheque clearances, and simulated prototype QR entries per
            company.
          </p>
        </div>

        <Link
          to={PAYMENT_ROUTES.create}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Record Payment</span>
        </Link>
      </div>

      <PaymentSummaryCards payments={filteredAndSorted} />

      <PaymentFilters
        filters={filters}
        companies={companyOptions}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing <strong>{paginatedPayments.length}</strong> of{' '}
          <strong>{filteredAndSorted.length}</strong> payment(s)
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400">Sort by:</span>
          {(
            [
              ['paymentDate', 'Date'],
              ['amount', 'Amount'],
              ['paymentReference', 'Reference'],
              ['customerName', 'Customer'],
            ] as Array<[SortField, string]>
          ).map(([field, label]) => (
            <button
              key={field}
              type="button"
              onClick={() => toggleSort(field)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                sortField === field
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{label}</span>
              <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-left">
          <p className="text-sm font-semibold text-rose-800">Failed to load payments</p>
          <p className="mt-1 text-xs text-rose-700">
            {error instanceof Error ? error.message : 'Unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
          >
            Retry
          </button>
        </div>
      ) : (
        <PaymentTable payments={paginatedPayments} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <span className="text-slate-500">
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}