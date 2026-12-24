import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Pencil, X } from 'lucide-react';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import { useCustomer } from '@/features/customers/hooks/useCustomer';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import {
  useAddCompanyAssociation,
  useRemoveCompanyAssociation,
  useUpdateCompanyAssociation,
} from '@/features/customers/hooks/useManageCustomerCompany';
import { CustomerDetailsCard } from '@/features/customers/components/CustomerDetailsCard';
import { CustomerSummaryCards } from '@/features/customers/components/CustomerSummaryCards';
import { CustomerCompanyTable } from '@/features/customers/components/CustomerCompanyTable';
import { CustomerCompanyAccountForm } from '@/features/customers/components/CustomerCompanyAccountForm';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import { useToast } from '@/app/providers/AppProviders';
import { normalizeApiError } from '@/lib/api-error';
import type { ManageCompanyAssociationFormValues } from '@/features/customers/schemas/customer.schema';
import type { EnrichedCompanyAssociation } from '@/features/customers/types/customer.types';

export function CustomerDetailsPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const { pushToast } = useToast();

  const { data: detail, isLoading, error, refetch } = useCustomer(customerId);
  const { data: companies = [] } = useCompanies();

  const addMutation = useAddCompanyAssociation(customerId ?? '');
  const updateAssocMutation = useUpdateCompanyAssociation(customerId ?? '');
  const removeAssocMutation = useRemoveCompanyAssociation(customerId ?? '');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAssoc, setEditingAssoc] = useState<EnrichedCompanyAssociation | null>(null);
  const [removingAssoc, setRemovingAssoc] = useState<EnrichedCompanyAssociation | null>(null);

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
            error={error ?? new Error('Customer record could not be loaded.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  const associatedCompanyIds = new Set(detail.associations.map((a) => a.companyId));
  const eligibleCompaniesToAdd = companies.filter(
    (c) => c.settings.status === 'ACTIVE' && !associatedCompanyIds.has(c.companyId)
  );

  const handleAddAssociation = async (values: ManageCompanyAssociationFormValues) => {
    try {
      await addMutation.mutateAsync({
        companyId: values.companyId,
        companyCustomerCode: values.companyCustomerCode,
        accountStatus: values.accountStatus,
        openingBalance: values.openingBalance,
        creditLimit: values.creditLimit,
        paymentTerms: values.paymentTerms,
      });
      setShowAddModal(false);
      pushToast('success', 'Company association added.');
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  const handleEditAssociation = async (values: ManageCompanyAssociationFormValues) => {
    if (!editingAssoc) return;
    try {
      await updateAssocMutation.mutateAsync({
        associationId: editingAssoc.id,
        accountStatus: values.accountStatus,
        openingBalance: values.openingBalance,
        creditLimit: values.creditLimit,
        paymentTerms: values.paymentTerms,
      });
      setEditingAssoc(null);
      pushToast('success', 'Company account updated.');
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  const handleToggleAccountStatus = async (assoc: EnrichedCompanyAssociation) => {
    const nextStatus = assoc.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateAssocMutation.mutateAsync({
        associationId: assoc.id,
        accountStatus: nextStatus,
        openingBalance: assoc.openingBalance,
        creditLimit: assoc.creditLimit,
        paymentTerms: assoc.paymentTerms,
      });
      pushToast(
        'success',
        `${assoc.companyCustomerCode} marked ${nextStatus === 'ACTIVE' ? 'Active' : 'Inactive'}.`
      );
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removingAssoc) return;
    try {
      await removeAssocMutation.mutateAsync(removingAssoc.id);
      setRemovingAssoc(null);
      pushToast('info', `Removed association with ${removingAssoc.companyName}.`);
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="text-left">
          <Link
            to={CUSTOMER_ROUTES.list}
            className="mb-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Customers</span>
          </Link>
          <h2 className="text-lg font-semibold text-slate-900">{detail.customer.fullName}</h2>
          <p className="font-mono text-xs text-slate-500">
            Global ID: {detail.customer.customerCode}
          </p>
        </div>

        <Link
          to={CUSTOMER_ROUTES.edit(detail.customer.id)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span>Edit Customer</span>
        </Link>
      </div>

      <CustomerSummaryCards overview={detail.consolidated} />

      <CustomerDetailsCard customer={detail.customer} />

      <CustomerCompanyTable
        associations={detail.associations}
        canAddMore={eligibleCompaniesToAdd.length > 0}
        onAddClick={() => setShowAddModal(true)}
        onEditClick={(assoc) => setEditingAssoc(assoc)}
        onToggleAccountStatus={handleToggleAccountStatus}
        onRemoveClick={(assoc) => setRemovingAssoc(assoc)}
      />

      {showAddModal && (
        <CustomerCompanyAccountForm
          mode="add"
          availableCompanies={eligibleCompaniesToAdd}
          isSubmitting={addMutation.isPending}
          onSubmit={handleAddAssociation}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {editingAssoc && (
        <CustomerCompanyAccountForm
          mode="edit"
          editingAssociation={editingAssoc}
          isSubmitting={updateAssocMutation.isPending}
          onSubmit={handleEditAssociation}
          onClose={() => setEditingAssoc(null)}
        />
      )}

      {removingAssoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Remove Company Association?
                  </h2>
                  <p className="font-mono text-xs text-slate-500">
                    {removingAssoc.companyCustomerCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRemovingAssoc(null)}
                disabled={removeAssocMutation.isPending}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              This removes the association between <strong>{detail.customer.fullName}</strong> and{' '}
              <strong>{removingAssoc.companyName}</strong>. The global customer profile and any
              historical company records are not deleted.
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRemovingAssoc(null)}
                disabled={removeAssocMutation.isPending}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removeAssocMutation.isPending}
                onClick={handleConfirmRemove}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {removeAssocMutation.isPending ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}