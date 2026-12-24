// src/features/companies/components/CompanyTable.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Building2, Eye, Pencil, Power } from 'lucide-react';
import { COMPANY_ROUTES } from '@/features/companies/constants/company.constants';
import { formatCompanyDate, getCompanyLifecycleMeta } from '@/features/companies/utils/company.utils';
import { CompanyStatusBadge } from '@/features/companies/components/CompanyStatusBadge';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import type { CompanyRecord } from '@/features/companies/types/company.types';

interface CompanyTableProps {
  companies: CompanyRecord[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onRequestStatusToggle: (company: CompanyRecord) => void;
  hasActiveFilters?: boolean;
}

type SortField = 'companyName' | 'companyCode' | 'createdAt';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 6;

export function CompanyTable({
  companies,
  isLoading,
  error,
  onRetry,
  onRequestStatusToggle,
  hasActiveFilters = false,
}: CompanyTableProps) {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortedCompanies = useMemo(() => {
    const copy = [...companies];
    copy.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'companyName') {
        comparison = a.companyName.localeCompare(b.companyName);
      } else if (sortField === 'companyCode') {
        comparison = a.companyCode.localeCompare(b.companyCode);
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });
    return copy;
  }, [companies, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedCompanies.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return sortedCompanies.slice(start, start + PAGE_SIZE);
  }, [sortedCompanies, safePage]);

  if (isLoading) {
    return <DashboardTableSkeleton rows={5} />;
  }

  if (error) {
    return <DashboardSectionError error={error} onRetry={onRetry} />;
  }

  if (companies.length === 0) {
    return (
      <div className="py-6">
        <DashboardEmptyState
          title={hasActiveFilters ? 'No matching companies found' : 'No companies configured yet'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query and status filters.'
              : 'Add your first business entity to start managing separate company profiles and settings.'
          }
        />
        {!hasActiveFilters && (
          <div className="pb-6 text-center">
            <Link
              to={COMPANY_ROUTES.create}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Add First Company</span>
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('companyName')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Company Name</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('companyCode')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Code</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Business Type
              </th>
              <th scope="col" className="px-4 py-3">
                Contact Number
              </th>
              <th scope="col" className="px-4 py-3">
                Email
              </th>
              <th scope="col" className="px-4 py-3">
                GST Status
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('createdAt')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Created</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {visibleRows.map((company) => {
              const lifecycle = getCompanyLifecycleMeta(company.settings.status);
              return (
                <tr key={company.companyId} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <div className="font-medium text-slate-900">{company.companyName}</div>
                    <div className="text-xs text-slate-500">{company.legalBusinessName}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-700">
                    {company.companyCode}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                    {company.businessType}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                    {company.contact.mobileNumber}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                    {company.contact.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    {company.gst.gstRegistered ? (
                      <div>
                        <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                          Registered
                        </span>
                        {company.gst.gstin && (
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                            {company.gst.gstin}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Not Registered
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <CompanyStatusBadge status={company.settings.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {formatCompanyDate(company.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={COMPANY_ROUTES.details(company.companyId)}
                        title="View company details"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      <Link
                        to={COMPANY_ROUTES.edit(company.companyId)}
                        title="Edit company"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => onRequestStatusToggle(company)}
                        title={`${lifecycle.actionLabel} company`}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          company.settings.status === 'ACTIVE'
                            ? 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100'
                            : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lifecycle.actionLabel}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sortedCompanies.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, sortedCompanies.length)} of {sortedCompanies.length}{' '}
            companies
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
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
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}