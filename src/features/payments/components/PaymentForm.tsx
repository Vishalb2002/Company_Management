// PaymentForm.tsx
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { PAYMENT_METHODS } from '@/features/payments/constants/payment.constants';
import {
  recordPaymentSchema,
  type RecordPaymentFormValues,
} from '@/features/payments/schemas/payment.schema';
import { PaymentCompanySelector } from '@/features/payments/components/PaymentCompanySelector';
import {
  PaymentCustomerSelector,
  type CompanyAssociatedCustomerOption,
} from '@/features/payments/components/PaymentCustomerSelector';
import {
  PaymentInvoiceSelector,
  type EligibleInvoiceOption,
} from '@/features/payments/components/PaymentInvoiceSelector';
import { PaymentMethodFields } from '@/features/payments/components/PaymentMethodFields';
import type {
  CompanyPaymentConfig,
  PaymentMethod,
  PaymentMethodDetails,
  RecordPaymentPayload,
} from '@/features/payments/types/payment.types';

interface PaymentFormProps {
  companies: Array<{
    companyId: string;
    companyName: string;
    companyCode: string;
    gstin?: string;
    isActive: boolean;
    currency: string;
  }>;
  getCustomersForCompany: (companyId: string) => CompanyAssociatedCustomerOption[];
  getEligibleInvoices: (companyId: string, customerId: string) => EligibleInvoiceOption[];
  getCompanyConfig: (companyId: string) => CompanyPaymentConfig | undefined;
  isSubmitting: boolean;
  serverError?: string | null;
  onSubmit: (payload: RecordPaymentPayload) => Promise<void> | void;
}

export function PaymentForm({
  companies,
  getCustomersForCompany,
  getEligibleInvoices,
  getCompanyConfig,
  isSubmitting,
  serverError,
  onSubmit,
}: PaymentFormProps) {
  const [methodDetails, setMethodDetails] = useState<PaymentMethodDetails>({
    chequeStatus: 'PENDING',
  });

  const form = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentSchema),
    defaultValues: {
      companyId: '',
      customerId: '',
      invoiceId: '',
      paymentDate: new Date().toISOString().slice(0, 10),
      amount: 0,
      method: 'CASH',
      paymentReference: '',
      receivedBy: '',
      notes: '',
      methodDetails: {},
    },
  });

  const watchedCompanyId = form.watch('companyId');
  const watchedCustomerId = form.watch('customerId');
  const watchedInvoiceId = form.watch('invoiceId');
  const watchedMethod = form.watch('method');
  const watchedAmount = form.watch('amount');

  const customerOptions = watchedCompanyId ? getCustomersForCompany(watchedCompanyId) : [];
  const invoiceOptions =
    watchedCompanyId && watchedCustomerId
      ? getEligibleInvoices(watchedCompanyId, watchedCustomerId)
      : [];
  const selectedCompany = companies.find((c) => c.companyId === watchedCompanyId);
  const selectedInvoice = invoiceOptions.find((inv) => inv.id === watchedInvoiceId);
  const companyConfig = watchedCompanyId ? getCompanyConfig(watchedCompanyId) : undefined;

  useEffect(() => {
    form.setValue('methodDetails', methodDetails);
  }, [methodDetails, form]);

  const handleCompanyChange = (companyId: string) => {
    form.setValue('companyId', companyId, { shouldValidate: true });
    form.setValue('customerId', '');
    form.setValue('invoiceId', '');
    form.setValue('amount', 0);
  };

  const handleCustomerChange = (customerId: string) => {
    form.setValue('customerId', customerId, { shouldValidate: true });
    form.setValue('invoiceId', '');
    form.setValue('amount', 0);
  };

  const handleInvoiceChange = (invoiceId: string) => {
    form.setValue('invoiceId', invoiceId, { shouldValidate: true });
    const match = invoiceOptions.find((i) => i.id === invoiceId);
    if (match) {
      form.setValue('amount', match.balanceDue, { shouldValidate: true });
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    if (selectedInvoice && values.amount > selectedInvoice.balanceDue + 0.001) {
      form.setError('amount', {
        type: 'manual',
        message: `Amount cannot exceed remaining balance (${selectedInvoice.balanceDue.toFixed(2)}).`,
      });
      return;
    }

    await onSubmit({
      companyId: values.companyId,
      customerId: values.customerId,
      invoiceId: values.invoiceId,
      paymentDate: values.paymentDate,
      amount: values.amount,
      method: values.method,
      paymentReference: values.paymentReference || undefined,
      receivedBy: values.receivedBy,
      notes: values.notes || undefined,
      methodDetails,
    });
  });

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-left"
    >
      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {serverError}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <PaymentCompanySelector
          companies={companies}
          value={watchedCompanyId}
          onChange={handleCompanyChange}
          error={form.formState.errors.companyId?.message}
        />

        <PaymentCustomerSelector
          companyId={watchedCompanyId}
          customers={customerOptions}
          value={watchedCustomerId}
          onChange={handleCustomerChange}
          error={form.formState.errors.customerId?.message}
        />
      </div>

      <PaymentInvoiceSelector
        customerId={watchedCustomerId}
        invoices={invoiceOptions}
        value={watchedInvoiceId}
        onChange={handleInvoiceChange}
        error={form.formState.errors.invoiceId?.message}
      />

      <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Payment Date <span className="text-rose-600">*</span>
          </label>
          <input
            type="date"
            {...form.register('paymentDate')}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.paymentDate && (
            <p className="mt-1 text-xs text-rose-600">
              {form.formState.errors.paymentDate.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Payment Amount <span className="text-rose-600">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            {...form.register('amount', { valueAsNumber: true })}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.amount && (
            <p className="mt-1 text-xs text-rose-600">{form.formState.errors.amount.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Payment Method <span className="text-rose-600">*</span>
          </label>
          <select
            {...form.register('method')}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Received By <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            {...form.register('receivedBy')}
            placeholder="Staff / cashier name"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.receivedBy && (
            <p className="mt-1 text-xs text-rose-600">
              {form.formState.errors.receivedBy.message}
            </p>
          )}
        </div>
      </div>

      <PaymentMethodFields
        method={watchedMethod as PaymentMethod}
        amount={Number(watchedAmount) || 0}
        currency={selectedInvoice?.currency || selectedCompany?.currency || 'INR'}
        companyName={selectedCompany?.companyName || 'Selected Company'}
        companyConfig={companyConfig}
        details={methodDetails}
        onChangeDetails={setMethodDetails}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Payment Reference (Optional — Auto-generated if blank)
          </label>
          <input
            type="text"
            {...form.register('paymentReference')}
            placeholder="e.g. APX-CSH-001"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
          <input
            type="text"
            {...form.register('notes')}
            placeholder="Optional remarks"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-xl bg-indigo-600 px-6 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving Payment...' : 'Record Payment'}
        </button>
      </div>
    </form>
  );
}