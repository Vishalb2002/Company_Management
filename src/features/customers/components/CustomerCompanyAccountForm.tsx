// src/features/customers/components/CustomerCompanyAccountForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { FormField } from '@/features/auth/components/FormField';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { PAYMENT_TERMS_OPTIONS } from '@/features/customers/constants/customer.constants';
import {
  manageCompanyAssociationSchema,
  type ManageCompanyAssociationFormValues,
} from '@/features/customers/schemas/customer.schema';
import type { CompanyRecord } from '@/features/companies/types/company.types';
import type { EnrichedCompanyAssociation } from '@/features/customers/types/customer.types';

interface CustomerCompanyAccountFormProps {
  mode: 'add' | 'edit';
  availableCompanies?: CompanyRecord[];
  editingAssociation?: EnrichedCompanyAssociation | null;
  isSubmitting: boolean;
  onSubmit: (values: ManageCompanyAssociationFormValues) => Promise<void> | void;
  onClose: () => void;
}

const modalInput =
  'h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CustomerCompanyAccountForm({
  mode,
  availableCompanies = [],
  editingAssociation,
  isSubmitting,
  onSubmit,
  onClose,
}: CustomerCompanyAccountFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ManageCompanyAssociationFormValues>({
    resolver: zodResolver(manageCompanyAssociationSchema),
    defaultValues:
      mode === 'edit' && editingAssociation
        ? {
            companyId: editingAssociation.companyId,
            companyCustomerCode: editingAssociation.companyCustomerCode,
            accountStatus: editingAssociation.accountStatus,
            openingBalance: editingAssociation.openingBalance,
            creditLimit: editingAssociation.creditLimit,
            paymentTerms: editingAssociation.paymentTerms,
          }
        : {
            companyId: availableCompanies[0]?.companyId ?? '',
            companyCustomerCode: '',
            accountStatus: 'ACTIVE',
            openingBalance: 0,
            creditLimit: 100000,
            paymentTerms: 'NET_30',
          },
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {mode === 'add' ? 'Associate Active Company' : 'Edit Company Account'}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === 'add'
                ? 'Creates a dedicated company customer ID and account profile'
                : `${editingAssociation?.companyName} (${editingAssociation?.companyCustomerCode})`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit(async (v) => onSubmit(v))} noValidate className="mt-4 space-y-4">
          {mode === 'add' ? (
            <FormField
              id="assoc-company-id"
              label="Active Company"
              error={errors.companyId?.message}
              required
            >
              <select id="assoc-company-id" {...register('companyId')} className={modalInput}>
                {availableCompanies.map((c) => (
                  <option key={c.companyId} value={c.companyId}>
                    {c.companyName} ({c.companyCode})
                  </option>
                ))}
              </select>
            </FormField>
          ) : (
            <FormField id="assoc-code-readonly" label="Company-Specific Customer ID">
              <input
                id="assoc-code-readonly"
                type="text"
                readOnly
                disabled
                {...register('companyCustomerCode')}
                className="h-10 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 font-mono text-xs font-semibold text-slate-600"
              />
            </FormField>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="assoc-status"
              label="Account Status"
              error={errors.accountStatus?.message}
              required
            >
              <select id="assoc-status" {...register('accountStatus')} className={modalInput}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </FormField>

            <FormField
              id="assoc-terms"
              label="Payment Terms"
              error={errors.paymentTerms?.message}
              required
            >
              <select id="assoc-terms" {...register('paymentTerms')} className={modalInput}>
                {PAYMENT_TERMS_OPTIONS.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="assoc-opening"
              label="Opening Balance (₹)"
              error={errors.openingBalance?.message}
              required
            >
              <input
                id="assoc-opening"
                type="number"
                step="0.01"
                {...register('openingBalance')}
                className={modalInput}
              />
            </FormField>

            <FormField
              id="assoc-credit"
              label="Credit Limit (₹)"
              error={errors.creditLimit?.message}
              required
            >
              <input
                id="assoc-credit"
                type="number"
                min={0}
                step="100"
                {...register('creditLimit')}
                className={modalInput}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <div className="w-40">
              <AuthSubmitButton
                type="submit"
                loading={isSubmitting}
                loadingText="Saving..."
              >
                {mode === 'add' ? 'Add Association' : 'Save Account'}
              </AuthSubmitButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}