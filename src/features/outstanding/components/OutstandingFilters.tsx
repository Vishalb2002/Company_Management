import { AGEING_BUCKETS_ORDER } from '@/features/outstanding/constants/outstanding.constants';
import type {
  AgeingBucket,
  CompanyVisibilityFilter,
  OutstandingFilters as OutstandingFilterValues,
  OutstandingStatusFilter,
} from '@/features/outstanding/types/outstanding.types';

interface FilterOption {
  id: string;
  label: string;
}

interface OutstandingFiltersProps {
  filters: OutstandingFilterValues;
  companies: ReadonlyArray<FilterOption>;
  customers: ReadonlyArray<FilterOption>;
  onChange: (next: OutstandingFilterValues) => void;
  onClear: () => void;
}

export function OutstandingFilters({
  filters,
  companies,
  customers,
  onChange,
  onClear,
}: OutstandingFiltersProps) {
  const patch = <K extends keyof OutstandingFilterValues>(
    key: K,
    value: OutstandingFilterValues[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <input
        type="search"
        value={filters.search ?? ''}
        onChange={(e) => patch('search', e.target.value)}
        placeholder="Search invoice, customer, ID..."
        className="h-9.5 rounded-xl border border-slate-300 px-3 text-xs lg:col-span-2"
      />

      <select
        value={filters.companyId ?? 'ALL'}
        onChange={(e) => patch('companyId', e.target.value)}
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
      >
        <option value="ALL">All Companies</option>
        {companies.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>

      <select
        value={filters.customerId ?? 'ALL'}
        onChange={(e) => patch('customerId', e.target.value)}
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
      >
        <option value="ALL">All Customers</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>

      <select
        value={filters.ageingBucket ?? 'ALL'}
        onChange={(e) => patch('ageingBucket', e.target.value as AgeingBucket | 'ALL')}
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
      >
        <option value="ALL">All Ageing Buckets</option>
        {AGEING_BUCKETS_ORDER.map((b) => (
          <option key={b.bucket} value={b.bucket}>
            {b.label}
          </option>
        ))}
      </select>

      <select
        value={filters.status ?? 'ALL'}
        onChange={(e) => patch('status', e.target.value as OutstandingStatusFilter)}
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs"
      >
        <option value="ALL">All Statuses</option>
        <option value="UNPAID">Unpaid</option>
        <option value="PARTIALLY_PAID">Partially Paid</option>
        <option value="OVERDUE">Overdue</option>
      </select>

      <div className="flex flex-wrap items-center gap-2 lg:col-span-6">
        <span className="text-[11px] text-slate-500">Due Range:</span>
        <input
          type="date"
          value={filters.dueFromDate ?? ''}
          onChange={(e) => patch('dueFromDate', e.target.value)}
          className="h-9 rounded-xl border border-slate-300 px-2.5 text-xs"
        />
        <input
          type="date"
          value={filters.dueToDate ?? ''}
          onChange={(e) => patch('dueToDate', e.target.value)}
          className="h-9 rounded-xl border border-slate-300 px-2.5 text-xs"
        />
        <select
          value={filters.companyVisibility ?? 'ALL'}
          onChange={(e) =>
            patch('companyVisibility', e.target.value as CompanyVisibilityFilter)
          }
          className="h-9 rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
        >
          <option value="ALL">Active &amp; Inactive Companies</option>
          <option value="ACTIVE">Active Companies</option>
          <option value="INACTIVE">Inactive Companies</option>
        </select>
        <button
          type="button"
          onClick={onClear}
          className="ml-auto h-9 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
}
