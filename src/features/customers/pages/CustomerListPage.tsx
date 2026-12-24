import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import { useCustomers } from '@/features/customers/hooks/useCustomers';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { CustomerFilters } from '@/features/customers/components/CustomerFilters';
import { CustomerTable } from '@/features/customers/components/CustomerTable';
import type { GlobalCustomerStatus } from '@/features/customers/types/customer.types';

export function CustomerListPage() {
  const { data: customers = [], isLoading, error, refetch } = useCustomers();
  const { data: companies = [] } = useCompanies();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | GlobalCustomerStatus>('ALL');
  const [companyFilter, setCompanyFilter] = useState<string>('ALL');

  const companyOptions = useMemo(
    () =>
      companies.map((c) => ({
        companyId: c.companyId,
        companyName: c.companyName,
        companyCode: c.companyCode,
      })),
    [companies]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesQuery =
        !q ||
        customer.customerCode.toLowerCase().includes(q) ||
        customer.fullName.toLowerCase().includes(q) ||
        customer.mobile.toLowerCase().includes(q) ||
        (customer.email ? customer.email.toLowerCase().includes(q) : false);

      const matchesStatus =
        statusFilter === 'ALL' || customer.globalStatus === statusFilter;

      const matchesCompany =
        companyFilter === 'ALL' ||
        customer.associatedCompanies.some((a) => a.companyId === companyFilter);

      return matchesQuery && matchesStatus && matchesCompany;
    });
  }, [customers, searchQuery, statusFilter, companyFilter]);

  const hasFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'ALL' || companyFilter !== 'ALL';

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="text-left">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">Customers Directory</h2>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {filteredCustomers.length} {filteredCustomers.length === 1 ? 'Customer' : 'Customers'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Global customer records with separate company-specific accounts and credit terms
          </p>
        </div>

        <Link
          to={CUSTOMER_ROUTES.create}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Customer</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        <div className="border-b border-slate-200/80 p-4 sm:p-5">
          <CustomerFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            companyFilter={companyFilter}
            onCompanyChange={setCompanyFilter}
            companyOptions={companyOptions}
          />
        </div>

        <CustomerTable
          customers={filteredCustomers}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          hasActiveFilters={hasFilters}
        />
      </div>
    </div>
  );
}