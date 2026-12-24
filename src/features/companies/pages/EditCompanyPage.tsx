import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY_ROUTES } from '@/features/companies/constants/company.constants';
import { useCompany } from '@/features/companies/hooks/useCompany';
import { useUpdateCompany } from '@/features/companies/hooks/useUpdateCompany';
import { CompanyForm } from '@/features/companies/components/CompanyForm';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import { useToast } from '@/app/providers/AppProviders';
import type { UpdateCompanyPayload } from '@/features/companies/types/company.types';

export function EditCompanyPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const { data: company, isLoading, error, refetch } = useCompany(companyId);
  const updateMutation = useUpdateCompany(companyId ?? '');

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <DashboardTableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !company || !companyId) {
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
            error={error ?? new Error('Unable to load company for editing.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  const handleSave = async (payload: UpdateCompanyPayload) => {
    try {
      const updated = await updateMutation.mutateAsync(payload);
      pushToast('success', `Updated "${updated.companyName}".`);
      navigate(COMPANY_ROUTES.details(updated.companyId), { replace: true });
    } catch {
      // Error banner rendered inside CompanyForm via serverError
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={COMPANY_ROUTES.details(company.companyId)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Company Details</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Edit Company</h2>
          <p className="mt-1 text-xs text-slate-500">
            Company ID (<span className="font-mono">{company.companyId}</span>) and Company Code (
            <span className="font-mono">{company.companyCode}</span>) remain locked after
            creation.
          </p>
        </div>

        <CompanyForm
          mode="edit"
          initialCompany={company}
          isSubmitting={updateMutation.isPending}
          serverError={updateMutation.error}
          onSubmitEdit={handleSave}
          onCancel={() => navigate(COMPANY_ROUTES.details(company.companyId))}
        />
      </div>
    </div>
  );
}