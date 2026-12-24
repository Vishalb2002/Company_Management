import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Power } from 'lucide-react';
import { COMPANY_ROUTES } from '@/features/companies/constants/company.constants';
import { useCompany } from '@/features/companies/hooks/useCompany';
import { useToggleCompanyStatus } from '@/features/companies/hooks/useToggleCompanyStatus';
import { getCompanyLifecycleMeta } from '@/features/companies/utils/company.utils';
import { CompanyDetailsCard } from '@/features/companies/components/CompanyDetailsCard';
import { CompanyStatusDialog } from '@/features/companies/components/CompanyStatusDialog';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import { useToast } from '@/app/providers/AppProviders';
import { normalizeApiError } from '@/lib/api-error';
import type { CompanyRecord } from '@/features/companies/types/company.types';

export function CompanyDetailsPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const { data: company, isLoading, error, refetch } = useCompany(companyId);
  const toggleStatusMutation = useToggleCompanyStatus();
  const { pushToast } = useToast();
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  const handleConfirmStatus = async (target: CompanyRecord) => {
    const meta = getCompanyLifecycleMeta(target.settings.status);
    try {
      const updated = await toggleStatusMutation.mutateAsync({
        companyId: target.companyId,
        status: meta.nextStatus,
      });
      setStatusDialogOpen(false);
      pushToast(
        'success',
        `${updated.companyName} status updated to ${
          updated.settings.status === 'ACTIVE' ? 'Active' : 'Inactive'
        }.`
      );
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <DashboardTableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="space-y-4">
        <Link
          to={COMPANY_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Companies</span>
        </Link>
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <DashboardSectionError
            error={error ?? new Error('Company details could not be loaded.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  const lifecycle = getCompanyLifecycleMeta(company.settings.status);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="text-left">
          <Link
            to={COMPANY_ROUTES.list}
            className="mb-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Companies</span>
          </Link>
          <h2 className="text-lg font-semibold text-slate-900">{company.companyName}</h2>
          <p className="font-mono text-xs text-slate-500">
            Code: {company.companyCode} &middot; ID: {company.companyId}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStatusDialogOpen(true)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition ${
              company.settings.status === 'ACTIVE'
                ? 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            <Power className="h-4 w-4" aria-hidden="true" />
            <span>{lifecycle.actionLabel}</span>
          </button>

          <Link
            to={COMPANY_ROUTES.edit(company.companyId)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit Company</span>
          </Link>
        </div>
      </div>

      <CompanyDetailsCard company={company} />

      <CompanyStatusDialog
        company={statusDialogOpen ? company : null}
        isSubmitting={toggleStatusMutation.isPending}
        onCancel={() => setStatusDialogOpen(false)}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
}