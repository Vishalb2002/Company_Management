// src/features/customers/components/CustomerFilters.tsx
import { Search } from 'lucide-react';
import type { GlobalCustomerStatus } from '@/features/customers/types/customer.types';

interface CompanyFilterOption {
  companyId: string;
  companyName: string;
  companyCode: string;
}

interface CustomerFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: 'ALL' | GlobalCustomerStatus;
  onStatusChange: (value: 'ALL' | GlobalCustomerStatus) => void;
  companyFilter: string;
  onCompanyChange: (value: string) => void;
  companyOptions: CompanyFilterOption[];
}

export function CustomerFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  companyFilter,
  onCompanyChange,
  companyOptions,
}: CustomerFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[240px]">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search ID, name, mobile, or email..."
          aria-label="Search customers by ID, name, mobile, or email"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as 'ALL' | GlobalCustomerStatus)}
        aria-label="Filter by customer status"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="ALL">All Statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
      </select>

      <select
        value={companyFilter}
        onChange={(e) => onCompanyChange(e.target.value)}
        aria-label="Filter by associated company"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="ALL">All Associated Companies</option>
        {companyOptions.map((c) => (
          <option key={c.companyId} value={c.companyId}>
            {c.companyName} ({c.companyCode})
          </option>
        ))}
      </select>
    </div>
  );
}