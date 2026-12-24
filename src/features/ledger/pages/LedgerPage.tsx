import { useMemo, useState } from 'react';
import { LEDGER_PAGE_SIZE } from '@/features/ledger/constants/ledger.constants';
import { useLedgerAccounts } from '@/features/ledger/hooks/useLedger';
import { LedgerSummaryCards } from '@/features/ledger/components/LedgerSummaryCards';
import { LedgerFilters, type LedgerFilterState } from '@/features/ledger/components/LedgerFilters';
import { LedgerTable } from '@/features/ledger/components/LedgerTable';
import { aggregateOverviewSummary } from '@/features/ledger/utils/ledger.utils';

const INITIAL_FILTERS: LedgerFilterState = {
  companyId: 'ALL',
  customerId: 'ALL',
  transactionType: 'ALL',
  fromDate: '',
  toDate: '',
  search: '',
};

export function LedgerPage() {
  const [filters, setFilters] = useState<LedgerFilterState>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState<'customerName' | 'closingBalance'>('customerName');
  const [page, setPage] = useState(1);

  const { data: rows = [], isLoading, isError, error, refetch } = useLedgerAccounts({
    companyId: filters.companyId,
    customerId: filters.customerId,
    search: filters.search,
  });

  const companyOptions = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((r) => map.set(r.account.companyId, r.account.companyName));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [rows]);

  const customerOptions = useMemo(() => {
    const map = new Map<string, string>();
    rows
      .filter((r) => filters.companyId === 'ALL' || r.account.companyId === filters.companyId)
      .forEach((r) =>
        map.set(
          r.account.customerId,
          `${r.account.customerName} (${r.account.globalCustomerCode})`
        )
      );
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [rows, filters.companyId]);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) =>
      sortBy === 'closingBalance'
        ? b.closingBalance - a.closingBalance
        : a.account.customerName.localeCompare(b.account.customerName)
    );
  }, [rows, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / LEDGER_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = sortedRows.slice(
    (safePage - 1) * LEDGER_PAGE_SIZE,
    safePage * LEDGER_PAGE_SIZE
  );

  const summary = useMemo(() => aggregateOverviewSummary(rows, 'INR'), [rows]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Customer Ledger</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Separate company-specific customer ledgers. Transactions from different companies are
            never combined.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setSortBy('customerName')}
            className={`rounded-xl border px-3 py-1.5 font-medium ${
              sortBy === 'customerName'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Sort: Name
          </button>
          <button
            type="button"
            onClick={() => setSortBy('closingBalance')}
            className={`rounded-xl border px-3 py-1.5 font-medium ${
              sortBy === 'closingBalance'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            Sort: Balance
          </button>
        </div>
      </div>

      <LedgerSummaryCards summary={summary} showAccountCount />

      <LedgerFilters
        filters={filters}
        companies={companyOptions}
        customers={customerOptions}
        showTransactionType={false}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
        onClear={() => {
          setFilters(INITIAL_FILTERS);
          setPage(1);
        }}
      />

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
          Loading ledger accounts...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-left text-xs text-rose-700">
          <p className="font-semibold">Failed to load ledger accounts</p>
          <p className="mt-1">{error instanceof Error ? error.message : 'Unexpected error'}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-xl bg-rose-700 px-3 py-1.5 font-medium text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <LedgerTable rows={paginatedRows} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <span className="text-slate-500">
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
