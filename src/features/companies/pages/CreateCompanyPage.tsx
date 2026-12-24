import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY_ROUTES } from '@/features/companies/constants/company.constants';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useCreateCompany } from '@/features/companies/hooks/useCreateCompany';
import { CompanyForm } from '@/features/companies/components/CompanyForm';
import { useToast } from '@/app/providers/AppProviders';
import type { CreateCompanyPayload } from '@/features/companies/types/company.types';

export function CreateCompanyPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const { data: companies = [] } = useCompanies();
  const createMutation = useCreateCompany();

  const existingCodes = companies.map((c) => c.companyCode);

  const handleCreate = async (payload: CreateCompanyPayload) => {
    try {
      const created = await createMutation.mutateAsync(payload);
      pushToast('success', `Company "${created.companyName}" created.`);
      navigate(COMPANY_ROUTES.details(created.companyId), { replace: true });
    } catch {
      // Error banner rendered inside CompanyForm via serverError
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={COMPANY_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Companies</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Add New Company</h2>
          <p className="mt-1 text-xs text-slate-500">
            Configure an independent business entity with its own contact, address, GST, and
            billing preferences.
          </p>
        </div>

        <CompanyForm
          mode="create"
          existingCodes={existingCodes}
          isSubmitting={createMutation.isPending}
          serverError={createMutation.error}
          onSubmitCreate={handleCreate}
          onCancel={() => navigate(COMPANY_ROUTES.list)}
        />
      </div>
    </div>
  );
}