import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useCreateCustomer } from '@/features/customers/hooks/useCreateCustomer';
import { CustomerForm } from '@/features/customers/components/CustomerForm';
import { useToast } from '@/app/providers/AppProviders';
import type { CreateCustomerPayload } from '@/features/customers/types/customer.types';

export function CreateCustomerPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const { data: companies = [] } = useCompanies();
  const createMutation = useCreateCustomer();

  const handleCreate = async (payload: CreateCustomerPayload) => {
    try {
      const created = await createMutation.mutateAsync(payload);
      pushToast(
        'success',
        `Customer "${created.customer.fullName}" (${created.customer.customerCode}) created.`
      );
      navigate(CUSTOMER_ROUTES.details(created.customer.id), { replace: true });
    } catch {
      // Handled via createMutation.error inside CustomerForm
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to={CUSTOMER_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Customers</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Add New Customer</h2>
          <p className="mt-1 text-xs text-slate-500">
            Creates one permanent global customer ID and unique company-specific customer accounts.
          </p>
        </div>

        <CustomerForm
          mode="create"
          companies={companies}
          isSubmitting={createMutation.isPending}
          serverError={createMutation.error}
          onSubmitCreate={handleCreate}
          onCancel={() => navigate(CUSTOMER_ROUTES.list)}
        />
      </div>
    </div>
  );
}