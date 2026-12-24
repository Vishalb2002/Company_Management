import { LEDGER_TRANSACTION_TYPE_OPTIONS } from '@/features/ledger/constants/ledger.constants';
import type { LedgerTransactionType } from '@/features/ledger/types/ledger.types';

export interface LedgerFilterState {
  companyId: string;
  customerId: string;
  transactionType: 'ALL' | LedgerTransactionType;
  fromDate: string;
  toDate: string;
  search: string;
}

interface OptionItem {
  id: string;
  label: string;
}

interface LedgerFiltersProps {
  filters: LedgerFilterState;
  companies: ReadonlyArray<OptionItem>;
  customers: ReadonlyArray<OptionItem>;
  showTransactionType?: boolean;
  onChange: (next: LedgerFilterState) => void;
  onClear: () => void;
}

export function LedgerFilters({
  filters,
  companies,
  customers,
  showTransactionType = true,
  onChange,
  onClear,
}: LedgerFiltersProps) {
  const setField = <K extends keyof LedgerFilterState>(key: K, value: LedgerFilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <input
        type="search"
        value={filters.search}
        onChange={(e) => setField('search', e.target.value)}
        placeholder="Search customer, ID, or ref..."
        aria-label="Search ledger"
        className="h-9.5 rounded-xl border border-slate-300 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none lg:col-span-2"
      />

      <select
        value={filters.companyId}
        onChange={(e) => {
          onChange({ ...filters, companyId: e.target.value, customerId: 'ALL' });
        }}
        aria-label="Company selector"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="ALL">All Companies</option>
        {companies.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>

      <select
        value={filters.customerId}
        onChange={(e) => setField('customerId', e.target.value)}
        aria-label="Customer selector"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="ALL">All Customers</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>

      {showTransactionType && (
        <select
          value={filters.transactionType}
          onChange={(e) =>
            setField('transactionType', e.target.value as LedgerFilterState['transactionType'])
          }
          aria-label="Transaction type"
          className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Transaction Types</option>
          {LEDGER_TRANSACTION_TYPE_OPTIONS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      )}

      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={filters.fromDate}
          onChange={(e) => setField('fromDate', e.target.value)}
          aria-label="From date"
          className="h-9.5 w-full rounded-xl border border-slate-300 px-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="date"
          value={filters.toDate}
          onChange={(e) => setField('toDate', e.target.value)}
          aria-label="To date"
          className="h-9.5 w-full rounded-xl border border-slate-300 px-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={onClear}
          className="h-9.5 shrink-0 rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
