import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import { useCustomer } from '@/features/customers/hooks/useCustomer';
import { useUpdateCustomer } from '@/features/customers/hooks/useUpdateCustomer';
import { CustomerForm } from '@/features/customers/components/CustomerForm';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import { useToast } from '@/app/providers/AppProviders';
import type { UpdateCustomerPayload } from '@/features/customers/types/customer.types';

export function EditCustomerPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const { data: detail, isLoading, error, refetch } = useCustomer(customerId);
  const updateMutation = useUpdateCustomer(customerId ?? '');

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <DashboardTableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !detail || !customerId) {
    return (
      <div className="space-y-4">
        <Link
          to={CUSTOMER_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Customers</span>
        </Link>
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <DashboardSectionError
            error={error ?? new Error('Unable to load customer for editing.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  const handleSave = async (payload: UpdateCustomerPayload) => {
    try {
      const updated = await updateMutation.mutateAsync(payload);
      pushToast('success', `Updated global profile for "${updated.customer.fullName}".`);
      navigate(CUSTOMER_ROUTES.details(updated.customer.id), { replace: true });
    } catch {
      // Handled via updateMutation.error inside CustomerForm
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to={CUSTOMER_ROUTES.details(detail.customer.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Customer Details</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Edit Global Customer</h2>
          <p className="mt-1 text-xs text-slate-500">
            Global Customer ID (<span className="font-mono">{detail.customer.customerCode}</span>)
            and existing company-specific IDs remain preserved.
          </p>
        </div>

        <CustomerForm
          mode="edit"
          initialCustomer={detail.customer}
          isSubmitting={updateMutation.isPending}
          serverError={updateMutation.error}
          onSubmitEdit={handleSave}
          onCancel={() => navigate(CUSTOMER_ROUTES.details(detail.customer.id))}
        />
      </div>
    </div>
  );
}