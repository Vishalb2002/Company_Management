import { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import type {
  CompanyOverviewItem,
  CompanyStatus,
} from '@/features/dashboard/types/dashboard.types';
import {
  formatCompactNumber,
  formatCurrency,
  getCompanyStatusBadge,
} from '@/features/dashboard/utils/dashboard.utils';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';

interface CompanyOverviewTableProps {
  companies: CompanyOverviewItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onSelectCompany?: (company: CompanyOverviewItem) => void;
  currencyCode?: string;
}

const PAGE_SIZE = 5;

export function CompanyOverviewTable({
  companies,
  isLoading,
  error,
  onRetry,
  onSelectCompany,
  currencyCode = 'INR',
}: CompanyOverviewTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CompanyStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCompanies = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return companies.filter((company) => {
      const matchesStatus = statusFilter === 'ALL' || company.status === statusFilter;
      const matchesQuery =
        !query ||
        company.companyName.toLowerCase().includes(query) ||
        company.companyCode.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [companies, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCompanies = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCompanies.slice(start, start + PAGE_SIZE);
  }, [filteredCompanies, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: 'ALL' | CompanyStatus) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  return (
    <section
      aria-labelledby="company-overview-heading"
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center">
        <div className="text-left">
          <h2 id="company-overview-heading" className="text-base font-semibold text-slate-900">
            Company Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Entity-level customer, billing, revenue, and dues breakdown
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search company or code..."
              aria-label="Search companies by name or code"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-56"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value as 'ALL' | CompanyStatus)}
            aria-label="Filter companies by status"
            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <DashboardTableSkeleton rows={5} />
      ) : error ? (
        <DashboardSectionError error={error} onRetry={onRetry} />
      ) : paginatedCompanies.length === 0 ? (
        <DashboardEmptyState
          title="No matching companies"
          description="No business entities match your current search or status filter."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Company Name
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Code
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Customers
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Invoices
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Revenue
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Outstanding
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedCompanies.map((company) => {
                  const badge = getCompanyStatusBadge(company.status);
                  return (
                    <tr key={company.companyId} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-900">
                        {company.companyName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                        {company.companyCode}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-slate-700">
                        {formatCompactNumber(company.totalCustomers)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-slate-700">
                        {formatCompactNumber(company.totalInvoices)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-slate-900">
                        {formatCurrency(company.totalRevenue, currencyCode)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-rose-600">
                        {formatCurrency(company.outstandingAmount, currencyCode)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectCompany?.(company)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredCompanies.length > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredCompanies.length)} of{' '}
                {filteredCompanies.length} companies
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="font-medium text-slate-800">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}