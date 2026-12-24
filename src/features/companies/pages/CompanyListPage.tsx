import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { COMPANY_ROUTES } from '@/features/companies/constants/company.constants';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useToggleCompanyStatus } from '@/features/companies/hooks/useToggleCompanyStatus';
import { getCompanyLifecycleMeta } from '@/features/companies/utils/company.utils';
import { CompanyFilters, type GstFilterValue } from '@/features/companies/components/CompanyFilters';
import { CompanyTable } from '@/features/companies/components/CompanyTable';
import { CompanyStatusDialog } from '@/features/companies/components/CompanyStatusDialog';
import { useToast } from '@/app/providers/AppProviders';
import { normalizeApiError } from '@/lib/api-error';
import type { CompanyRecord, CompanyStatus } from '@/features/companies/types/company.types';

export function CompanyListPage() {
  const { data: companies = [], isLoading, error, refetch } = useCompanies();
  const toggleStatusMutation = useToggleCompanyStatus();
  const { pushToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CompanyStatus>('ALL');
  const [gstFilter, setGstFilter] = useState<GstFilterValue>('ALL');
  const [dialogTarget, setDialogTarget] = useState<CompanyRecord | null>(null);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companies.filter((company) => {
      const matchesQuery =
        !q ||
        company.companyName.toLowerCase().includes(q) ||
        company.companyCode.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || company.settings.status === statusFilter;
      const matchesGst =
        gstFilter === 'ALL' ||
        (gstFilter === 'REGISTERED' && company.gst.gstRegistered) ||
        (gstFilter === 'UNREGISTERED' && !company.gst.gstRegistered);

      return matchesQuery && matchesStatus && matchesGst;
    });
  }, [companies, searchQuery, statusFilter, gstFilter]);

  const handleConfirmStatusChange = async (company: CompanyRecord) => {
    const meta = getCompanyLifecycleMeta(company.settings.status);
    try {
      const updated = await toggleStatusMutation.mutateAsync({
        companyId: company.companyId,
        status: meta.nextStatus,
      });
      setDialogTarget(null);
      pushToast(
        'success',
        `${updated.companyName} is now ${
          updated.settings.status === 'ACTIVE' ? 'Active' : 'Inactive'
        }.`
      );
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  const hasFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'ALL' || gstFilter !== 'ALL';

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="text-left">
          <h2 className="text-base font-semibold text-slate-900">Companies Directory</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage independent company profiles, GST preferences, and active status
          </p>
        </div>

        <Link
          to={COMPANY_ROUTES.create}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Company</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        <div className="border-b border-slate-200/80 p-4 sm:p-5">
          <CompanyFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            gstFilter={gstFilter}
            onGstChange={setGstFilter}
          />
        </div>

        <CompanyTable
          companies={filteredCompanies}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          onRequestStatusToggle={(company) => setDialogTarget(company)}
          hasActiveFilters={hasFilters}
        />
      </div>

      <CompanyStatusDialog
        company={dialogTarget}
        isSubmitting={toggleStatusMutation.isPending}
        onCancel={() => setDialogTarget(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  );
}