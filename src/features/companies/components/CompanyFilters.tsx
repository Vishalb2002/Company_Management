// src/features/companies/components/CompanyFilters.tsx
import { Search } from 'lucide-react';
import type { CompanyStatus } from '@/features/companies/types/company.types';

export type GstFilterValue = 'ALL' | 'REGISTERED' | 'UNREGISTERED';

interface CompanyFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: 'ALL' | CompanyStatus;
  onStatusChange: (val: 'ALL' | CompanyStatus) => void;
  gstFilter: GstFilterValue;
  onGstChange: (val: GstFilterValue) => void;
}

export function CompanyFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  gstFilter,
  onGstChange,
}: CompanyFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[230px]">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search company name or code..."
          aria-label="Search companies by name or code"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as 'ALL' | CompanyStatus)}
        aria-label="Filter by active or inactive status"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="ALL">All Statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
      </select>

      <select
        value={gstFilter}
        onChange={(e) => onGstChange(e.target.value as GstFilterValue)}
        aria-label="Filter by GST registration status"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="ALL">All GST Statuses</option>
        <option value="REGISTERED">GST Registered</option>
        <option value="UNREGISTERED">Non-GST / Unregistered</option>
      </select>
    </div>
  );
}