import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  createLedgerAdjustmentSchema,
  type CreateLedgerAdjustmentFormValues,
} from '@/features/ledger/schemas/ledger.schema';
import type { CreateLedgerAdjustmentPayload } from '@/features/ledger/types/ledger.types';

interface LedgerAdjustmentFormProps {
  companyId: string;
  companyName: string;
  customerId: string;
  customerName: string;
  customerCompanyAccountId: string;
  companyCustomerCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  isSubmitting: boolean;
  serverError?: string | null;
  onSubmit: (payload: CreateLedgerAdjustmentPayload) => Promise<void> | void;
}

export function LedgerAdjustmentForm({
  companyId,
  companyName,
  customerId,
  customerName,
  customerCompanyAccountId,
  companyCustomerCode,
  accountStatus,
  isSubmitting,
  serverError,
  onSubmit,
}: LedgerAdjustmentFormProps) {
  const form = useForm<CreateLedgerAdjustmentFormValues>({
    resolver: zodResolver(createLedgerAdjustmentSchema),
    defaultValues: {
      companyId,
      customerId,
      customerCompanyAccountId,
      transactionDate: new Date().toISOString().slice(0, 10),
      adjustmentType: 'DEBIT_ADJUSTMENT',
      amount: 0,
      reason: '',
      referenceNumber: '',
      createdBy: 'Finance Desk',
    },
  });

  const handleFormSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      companyId: values.companyId,
      customerId: values.customerId,
      customerCompanyAccountId: values.customerCompanyAccountId,
      transactionDate: values.transactionDate,
      adjustmentType: values.adjustmentType,
      amount: values.amount,
      reason: values.reason,
      referenceNumber: values.referenceNumber || undefined,
      createdBy: values.createdBy || undefined,
    });
    form.reset({
      companyId,
      customerId,
      customerCompanyAccountId,
      transactionDate: new Date().toISOString().slice(0, 10),
      adjustmentType: values.adjustmentType,
      amount: 0,
      reason: '',
      referenceNumber: '',
      createdBy: values.createdBy,
    });
  });

  const isDisabled = isSubmitting || accountStatus !== 'ACTIVE';

  return (
    <form
      onSubmit={handleFormSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-left"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Record Ledger Adjustment</h3>
          <p className="text-[11px] text-slate-500">
            {companyName} &middot; {customerName} ({companyCustomerCode})
          </p>
        </div>
        {accountStatus !== 'ACTIVE' && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
            Account {accountStatus}
          </span>
        )}
      </div>

      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {serverError}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Adjustment Type</label>
          <select
            {...form.register('adjustmentType')}
            disabled={isDisabled}
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          >
            <option value="DEBIT_ADJUSTMENT">Debit Adjustment (+ Receivable)</option>
            <option value="CREDIT_ADJUSTMENT">Credit Adjustment (- Receivable)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Transaction Date</label>
          <input
            type="date"
            {...form.register('transactionDate')}
            disabled={isDisabled}
            className="h-9.5 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.transactionDate && (
            <p className="mt-1 text-[11px] text-rose-600">
              {form.formState.errors.transactionDate.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            {...form.register('amount', { valueAsNumber: true })}
            disabled={isDisabled}
            className="h-9.5 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.amount && (
            <p className="mt-1 text-[11px] text-rose-600">
              {form.formState.errors.amount.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Reason / Description <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            {...form.register('reason')}
            disabled={isDisabled}
            placeholder="Mandatory audit reason for adjustment"
            className="h-9.5 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.reason && (
            <p className="mt-1 text-[11px] text-rose-600">
              {form.formState.errors.reason.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Reference No. (Optional)
          </label>
          <input
            type="text"
            {...form.register('referenceNumber')}
            disabled={isDisabled}
            placeholder="ADJ-0001"
            className="h-9.5 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isDisabled}
          className="h-9.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Posting...' : 'Post Adjustment'}
        </button>
      </div>
    </form>
  );
}
