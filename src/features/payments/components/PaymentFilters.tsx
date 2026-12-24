import { PAYMENT_METHODS, PAYMENT_STATUSES } from '@/features/payments/constants/payment.constants';
import type { PaymentMethod, PaymentStatus } from '@/features/payments/types/payment.types';

export interface PaymentFilterValues {
  search: string;
  companyId: string;
  method: 'ALL' | PaymentMethod;
  status: 'ALL' | PaymentStatus;
  fromDate: string;
  toDate: string;
}

interface CompanyOption {
  companyId: string;
  companyName: string;
}

interface PaymentFiltersProps {
  filters: PaymentFilterValues;
  companies: CompanyOption[];
  onChange: (next: PaymentFilterValues) => void;
  onReset: () => void;
}

export function PaymentFilters({
  filters,
  companies,
  onChange,
  onReset,
}: PaymentFiltersProps) {
  const update = <K extends keyof PaymentFilterValues>(key: K, value: PaymentFilterValues[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <input
        type="search"
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
        placeholder="Search ref, customer, invoice..."
        aria-label="Search payments"
        className="h-9.5 rounded-xl border border-slate-300 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none lg:col-span-2"
      />

      <select
        value={filters.companyId}
        onChange={(e) => update('companyId', e.target.value)}
        aria-label="Filter by company"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="ALL">All Companies</option>
        {companies.map((c) => (
          <option key={c.companyId} value={c.companyId}>
            {c.companyName}
          </option>
        ))}
      </select>

      <select
        value={filters.method}
        onChange={(e) => update('method', e.target.value as PaymentFilterValues['method'])}
        aria-label="Filter by payment method"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="ALL">All Methods</option>
        {PAYMENT_METHODS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => update('status', e.target.value as PaymentFilterValues['status'])}
        aria-label="Filter by payment status"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="ALL">All Statuses</option>
        {PAYMENT_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={filters.fromDate}
          onChange={(e) => update('fromDate', e.target.value)}
          aria-label="From date"
          className="h-9.5 w-full rounded-xl border border-slate-300 px-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="date"
          value={filters.toDate}
          onChange={(e) => update('toDate', e.target.value)}
          aria-label="To date"
          className="h-9.5 w-full rounded-xl border border-slate-300 px-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={onReset}
          className="h-9.5 shrink-0 rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}