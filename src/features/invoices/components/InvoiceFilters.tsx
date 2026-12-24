// src/features/invoices/components/InvoiceFilters.tsx
import { Search } from 'lucide-react';
import type {
  InvoiceLifecycleStatus,
  InvoiceType,
} from '@/features/invoices/types/invoice.types';

interface CompanyOption {
  companyId: string;
  companyName: string;
  companyCode: string;
}

interface InvoiceFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  companyFilter: string;
  onCompanyChange: (val: string) => void;
  typeFilter: 'ALL' | InvoiceType;
  onTypeChange: (val: 'ALL' | InvoiceType) => void;
  statusFilter: 'ALL' | InvoiceLifecycleStatus;
  onStatusChange: (val: 'ALL' | InvoiceLifecycleStatus) => void;
  fromDate: string;
  onFromDateChange: (val: string) => void;
  toDate: string;
  onToDateChange: (val: string) => void;
  companies: CompanyOption[];
}

export function InvoiceFilters({
  searchQuery,
  onSearchChange,
  companyFilter,
  onCompanyChange,
  typeFilter,
  onTypeChange,
  statusFilter,
  onStatusChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  companies,
}: InvoiceFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative lg:col-span-2">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search invoice # or customer..."
          aria-label="Search invoices by number or customer name"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <select
        value={companyFilter}
        onChange={(e) => onCompanyChange(e.target.value)}
        aria-label="Filter by company"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700"
      >
        <option value="ALL">All Companies</option>
        {companies.map((c) => (
          <option key={c.companyId} value={c.companyId}>
            {c.companyName} ({c.companyCode})
          </option>
        ))}
      </select>

      <select
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value as 'ALL' | InvoiceType)}
        aria-label="Filter by invoice type"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700"
      >
        <option value="ALL">GST &amp; Non-GST</option>
        <option value="GST">GST Invoice</option>
        <option value="NON_GST">Non-GST Invoice</option>
      </select>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as 'ALL' | InvoiceLifecycleStatus)}
        aria-label="Filter by invoice status"
        className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700"
      >
        <option value="ALL">All Statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="ISSUED">Issued</option>
        <option value="PARTIALLY_PAID">Partially Paid</option>
        <option value="PAID">Paid</option>
        <option value="OVERDUE">Overdue</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={fromDate}
          onChange={(e) => onFromDateChange(e.target.value)}
          aria-label="From invoice date"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-2 text-xs text-slate-700"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => onToDateChange(e.target.value)}
          aria-label="To invoice date"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-2 text-xs text-slate-700"
        />
      </div>
    </div>
  );
}