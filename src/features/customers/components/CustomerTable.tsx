// src/features/customers/components/CustomerTable.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Eye, Pencil, UserPlus } from 'lucide-react';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import {
  formatCustomerDate,
  formatCustomerType,
} from '@/features/customers/utils/customer.utils';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import { CustomerStatusBadge } from '@/features/customers/components/CustomerStatusBadge';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import type { CustomerListItem } from '@/features/customers/types/customer.types';

interface CustomerTableProps {
  customers: CustomerListItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  hasActiveFilters?: boolean;
}

type SortKey = 'fullName' | 'customerCode' | 'createdAt' | 'consolidatedOutstanding';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 7;

export function CustomerTable({
  customers,
  isLoading,
  error,
  onRetry,
  hasActiveFilters = false,
}: CustomerTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortedCustomers = useMemo(() => {
    const list = [...customers];
    list.sort((a, b) => {
      let delta = 0;
      if (sortKey === 'fullName') {
        delta = a.fullName.localeCompare(b.fullName);
      } else if (sortKey === 'customerCode') {
        delta = a.customerCode.localeCompare(b.customerCode);
      } else if (sortKey === 'consolidatedOutstanding') {
        delta = a.consolidatedOutstanding - b.consolidatedOutstanding;
      } else {
        delta = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortDir === 'asc' ? delta : -delta;
    });
    return list;
  }, [customers, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedCustomers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return sortedCustomers.slice(start, start + PAGE_SIZE);
  }, [sortedCustomers, safePage]);

  if (isLoading) {
    return <DashboardTableSkeleton rows={5} />;
  }

  if (error) {
    return <DashboardSectionError error={error} onRetry={onRetry} />;
  }

  if (customers.length === 0) {
    return (
      <div className="py-6">
        <DashboardEmptyState
          title={hasActiveFilters ? 'No matching customers' : 'No customers registered yet'}
          description={
            hasActiveFilters
              ? 'Adjust or clear your search term and filters to view records.'
              : 'Create a customer record and link it to one or more active companies.'
          }
        />
        {!hasActiveFilters && (
          <div className="pb-6 text-center">
            <Link
              to={CUSTOMER_ROUTES.create}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Customer</span>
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
                  onClick={() => handleSort('customerCode')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Global ID</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('fullName')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Customer Name</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Mobile
              </th>
              <th scope="col" className="px-4 py-3">
                Email
              </th>
              <th scope="col" className="px-4 py-3">
                Associated Companies
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('consolidatedOutstanding')}
                  className="ml-auto inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Total Outstanding</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('createdAt')}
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
            {pageRows.map((customer) => (
              <tr key={customer.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                  {customer.customerCode}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="font-medium text-slate-900">{customer.fullName}</div>
                  <div className="text-xs text-slate-500">
                    {formatCustomerType(customer.customerType)}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                  {customer.mobile}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                  {customer.email || '—'}
                </td>
                <td className="px-4 py-3.5 text-xs">
                  {customer.associatedCompanies.length === 0 ? (
                    <span className="text-slate-400">None</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {customer.associatedCompanies.map((assoc) => (
                        <span
                          key={assoc.associationId}
                          title={`${assoc.companyName} (${assoc.companyCustomerCode})`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          <span className="font-mono text-[10px] text-indigo-700">
                            {assoc.companyCode}
                          </span>
                          <span className="max-w-[110px] truncate">{assoc.companyName}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <span
                    className={`text-xs font-semibold ${
                      customer.consolidatedOutstanding > 0 ? 'text-rose-600' : 'text-slate-700'
                    }`}
                  >
                    {formatCurrency(customer.consolidatedOutstanding, 'INR')}
                  </span>
                  <span className="block text-[10px] text-slate-400">Consolidated view</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <CustomerStatusBadge status={customer.globalStatus} />
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                  {formatCustomerDate(customer.createdAt)}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link
                      to={CUSTOMER_ROUTES.details(customer.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View</span>
                    </Link>
                    <Link
                      to={CUSTOMER_ROUTES.edit(customer.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sortedCustomers.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, sortedCustomers.length)} of {sortedCustomers.length}{' '}
            customers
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