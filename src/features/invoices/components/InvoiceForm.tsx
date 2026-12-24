// src/features/invoices/components/InvoiceForm.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormField } from '@/features/auth/components/FormField';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { normalizeApiError } from '@/lib/api-error';
import { INDIAN_STATES } from '@/features/companies/constants/company.constants';
import { CUSTOMER_ROUTES } from '@/features/customers/constants/customer.constants';
import { useCustomer } from '@/features/customers/hooks/useCustomer';
import { usePreviewInvoiceNumber } from '@/features/invoices/hooks/usePreviewInvoiceNumber';
import {
  createInvoiceFormSchema,
  editDraftInvoiceFormSchema,
  type CreateInvoiceFormValues,
  type EditDraftInvoiceFormValues,
} from '@/features/invoices/schemas/invoice.schema';
import { calculateInvoiceBreakdown } from '@/features/invoices/utils/invoice.calculations';
import { formatAddressSummary } from '@/features/customers/utils/customer.utils';
import { DEFAULT_TERMS_AND_CONDITIONS } from '@/features/invoices/constants/invoice.constants';
import { InvoiceLineItemsEditor } from '@/features/invoices/components/InvoiceLineItemsEditor';
import type { CompanyRecord } from '@/features/companies/types/company.types';
import type { CustomerListItem } from '@/features/customers/types/customer.types';
import type {
  CreateInvoicePayload,
  InvoiceLineItemInput,
  InvoiceListItem,
  InvoiceType,
  UpdateDraftInvoicePayload,
} from '@/features/invoices/types/invoice.types';

const fieldInput =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

function makeBlankLineItem(index: number): InvoiceLineItemInput {
  return {
    id: `line_${Date.now().toString(36)}_${index}`,
    description: '',
    hsnSacCode: '',
    quantity: 1,
    unit: 'Nos',
    rate: 0,
    discountType: 'PERCENTAGE',
    discountValue: 0,
    taxRate: 18,
  };
}

interface CreateProps {
  mode: 'create';
  companies: CompanyRecord[];
  customers: CustomerListItem[];
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitCreate: (payload: CreateInvoicePayload) => Promise<void> | void;
  onCancel: () => void;
}

interface EditDraftProps {
  mode: 'edit-draft';
  initialInvoice: InvoiceListItem;
  companies: CompanyRecord[];
  customers: CustomerListItem[];
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitEdit: (payload: UpdateDraftInvoicePayload) => Promise<void> | void;
  onCancel: () => void;
}

export type InvoiceFormProps = CreateProps | EditDraftProps;

export function InvoiceForm(props: InvoiceFormProps) {
  if (props.mode === 'create') {
    return <CreateInvoiceFormInner {...props} />;
  }
  return <EditDraftInvoiceFormInner {...props} />;
}

function CreateInvoiceFormInner({
  companies,
  customers,
  isSubmitting,
  serverError,
  onSubmitCreate,
  onCancel,
}: CreateProps) {
  const activeCompanies = companies.filter((c) => c.settings.status === 'ACTIVE');
  const today = new Date().toISOString().slice(0, 10);
  const dueDefault = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  const [items, setItems] = useState<InvoiceLineItemInput[]>([makeBlankLineItem(0)]);
  const [submitMode, setSubmitMode] = useState<'DRAFT' | 'ISSUED'>('ISSUED');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(createInvoiceFormSchema),
    defaultValues: {
      companyId: activeCompanies[0]?.companyId ?? '',
      customerId: '',
      invoiceDate: today,
      dueDate: dueDefault,
      invoiceType: 'GST',
      placeOfSupply: activeCompanies[0]?.gst.stateOfRegistration ?? 'Punjab',
      referenceNumber: '',
      purchaseOrderNumber: '',
      notes: '',
      termsAndConditions: DEFAULT_TERMS_AND_CONDITIONS,
      items,
    },
  });

  const selectedCompanyId = watch('companyId');
  const selectedCustomerId = watch('customerId');
  const invoiceDate = watch('invoiceDate');
  const invoiceType = watch('invoiceType');
  const placeOfSupply = watch('placeOfSupply');

  const selectedCompany = activeCompanies.find((c) => c.companyId === selectedCompanyId);
  const { data: previewNumber } = usePreviewInvoiceNumber(selectedCompanyId, invoiceDate);
  const { data: selectedCustomerDetail } = useCustomer(selectedCustomerId || undefined);

  useEffect(() => {
    if (selectedCompany && !selectedCompany.gst.gstRegistered && invoiceType === 'GST') {
      setValue('invoiceType', 'NON_GST');
    }
    if (selectedCompany && !placeOfSupply) {
      setValue('placeOfSupply', selectedCompany.gst.stateOfRegistration);
    }
  }, [selectedCompany, invoiceType, placeOfSupply, setValue]);

  const companyCustomers = customers.filter((cust) =>
    cust.associatedCompanies.some((a) => a.companyId === selectedCompanyId)
  );

  const handleCompanyChange = (nextCompanyId: string) => {
    setValue('companyId', nextCompanyId, { shouldValidate: true });
    setValue('customerId', '', { shouldValidate: true });
    const nextCmp = activeCompanies.find((c) => c.companyId === nextCompanyId);
    if (nextCmp) {
      setValue('placeOfSupply', nextCmp.gst.stateOfRegistration);
      if (!nextCmp.gst.gstRegistered) {
        setValue('invoiceType', 'NON_GST');
      }
    }
  };

  const syncItems = (next: InvoiceLineItemInput[]) => {
    setItems(next);
    setValue('items', next, { shouldValidate: true });
  };

  const breakdown = calculateInvoiceBreakdown({
    items,
    invoiceType,
    companyStateOfRegistration: selectedCompany?.gst.stateOfRegistration ?? 'Punjab',
    placeOfSupply,
  });

  const onValid = handleSubmit(async (values) => {
    await onSubmitCreate({
      ...values,
      items,
      saveAs: submitMode,
    });
  });

  const activeCompanyAssoc = selectedCustomerDetail?.associations.find(
    (a) => a.companyId === selectedCompanyId
  );

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      {/* A. Company Selection */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 pb-2 text-left">
          <h3 className="text-sm font-semibold text-slate-900">A. Company Selection</h3>
          <p className="text-xs text-slate-500">
            Select one active issuing company (cannot be changed after invoice issue)
          </p>
        </div>

        <FormField
          id="inv-company"
          label="Issuing Company"
          error={errors.companyId?.message}
          required
        >
          <select
            id="inv-company"
            value={selectedCompanyId}
            onChange={(e) => handleCompanyChange(e.target.value)}
            className={fieldInput}
          >
            <option value="">Select an active company</option>
            {activeCompanies.map((c) => (
              <option key={c.companyId} value={c.companyId}>
                {c.companyName} ({c.companyCode})
              </option>
            ))}
          </select>
        </FormField>

        {selectedCompany && (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="block font-semibold text-slate-500">Address</span>
              <span className="text-slate-800">{formatAddressSummary(selectedCompany.address)}</span>
            </div>
            <div>
              <span className="block font-semibold text-slate-500">Contact</span>
              <span className="text-slate-800">
                {selectedCompany.contact.mobileNumber} &middot; {selectedCompany.contact.email}
              </span>
            </div>
            <div>
              <span className="block font-semibold text-slate-500">GST Registration</span>
              <span className="font-mono text-slate-800">
                {selectedCompany.gst.gstRegistered
                  ? selectedCompany.gst.gstin || 'Registered'
                  : 'Non-GST Entity'}
              </span>
            </div>
            <div>
              <span className="block font-semibold text-slate-500">Numbering &amp; Currency</span>
              <span className="text-slate-800">
                {selectedCompany.settings.invoiceNumberingPreference} ({selectedCompany.settings.defaultCurrency})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* B. Customer Selection */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div className="text-left">
            <h3 className="text-sm font-semibold text-slate-900">B. Customer Selection</h3>
            <p className="text-xs text-slate-500">
              Only customers associated with the selected company are eligible
            </p>
          </div>
          <Link
            to={CUSTOMER_ROUTES.create}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            + Add New Customer
          </Link>
        </div>

        <FormField
          id="inv-customer"
          label="Customer"
          error={errors.customerId?.message}
          required
        >
          <select
            id="inv-customer"
            disabled={!selectedCompanyId}
            {...register('customerId')}
            className={`${fieldInput} disabled:bg-slate-100`}
          >
            <option value="">
              {selectedCompanyId
                ? 'Select an associated customer'
                : 'Select a company first'}
            </option>
            {companyCustomers.map((cust) => {
              const assoc = cust.associatedCompanies.find(
                (a) => a.companyId === selectedCompanyId
              );
              return (
                <option key={cust.id} value={cust.id}>
                  {cust.fullName} ({cust.customerCode} · {assoc?.companyCustomerCode})
                </option>
              );
            })}
          </select>
        </FormField>

        {selectedCustomerDetail && activeCompanyAssoc && (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left text-xs sm:grid-cols-3">
            <div>
              <span className="block font-semibold text-slate-500">IDs</span>
              <span className="font-mono text-slate-800">
                Global: {selectedCustomerDetail.customer.customerCode}
                <br />
                Company ID: {activeCompanyAssoc.companyCustomerCode}
              </span>
            </div>
            <div>
              <span className="block font-semibold text-slate-500">Contact</span>
              <span className="text-slate-800">
                {selectedCustomerDetail.customer.mobile}
                <br />
                {selectedCustomerDetail.customer.email || '—'}
              </span>
            </div>
            <div>
              <span className="block font-semibold text-slate-500">Billing &amp; Shipping</span>
              <span className="text-slate-800">
                Bill: {formatAddressSummary(selectedCustomerDetail.customer.billingAddress)}
                <br />
                Ship: {formatAddressSummary(selectedCustomerDetail.customer.shippingAddress)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* C. Invoice Information */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 pb-2 text-left">
          <h3 className="text-sm font-semibold text-slate-900">C. Invoice Information</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FormField id="inv-number-preview" label="Invoice Number (Next Sequence)">
            <input
              id="inv-number-preview"
              type="text"
              readOnly
              disabled
              value={previewNumber || 'Select company'}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 font-mono text-xs font-semibold text-slate-700"
            />
          </FormField>

          <FormField
            id="inv-date"
            label="Invoice Date"
            error={errors.invoiceDate?.message}
            required
          >
            <input id="inv-date" type="date" {...register('invoiceDate')} className={fieldInput} />
          </FormField>

          <FormField id="inv-due-date" label="Due Date" error={errors.dueDate?.message} required>
            <input id="inv-due-date" type="date" {...register('dueDate')} className={fieldInput} />
          </FormField>

          <FormField
            id="inv-type"
            label="Invoice Type"
            error={errors.invoiceType?.message}
            required
          >
            <select
              id="inv-type"
              {...register('invoiceType')}
              onChange={(e) => setValue('invoiceType', e.target.value as InvoiceType)}
              className={fieldInput}
            >
              <option value="GST" disabled={selectedCompany && !selectedCompany.gst.gstRegistered}>
                GST Invoice
              </option>
              <option value="NON_GST">Non-GST Invoice</option>
            </select>
          </FormField>

          <FormField
            id="inv-supply"
            label="Place of Supply"
            error={errors.placeOfSupply?.message}
            required
          >
            <select id="inv-supply" {...register('placeOfSupply')} className={fieldInput}>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="inv-ref"
            label="Reference Number"
            hint="Optional"
            error={errors.referenceNumber?.message}
          >
            <input
              id="inv-ref"
              type="text"
              placeholder="Optional reference"
              {...register('referenceNumber')}
              className={fieldInput}
            />
          </FormField>

          <FormField
            id="inv-po"
            label="Purchase Order Number"
            hint="Optional"
            error={errors.purchaseOrderNumber?.message}
          >
            <input
              id="inv-po"
              type="text"
              placeholder="Optional PO number"
              {...register('purchaseOrderNumber')}
              className={fieldInput}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField id="inv-notes" label="Notes" hint="Optional">
            <textarea
              id="inv-notes"
              rows={2}
              {...register('notes')}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3 text-sm text-slate-900"
            />
          </FormField>
          <FormField id="inv-terms" label="Terms & Conditions">
            <textarea
              id="inv-terms"
              rows={2}
              {...register('termsAndConditions')}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3 text-sm text-slate-900"
            />
          </FormField>
        </div>
      </div>

      {/* D. Invoice Items */}
      <InvoiceLineItemsEditor
        items={items}
        calculatedItems={breakdown.lineItems}
        totals={breakdown.totals}
        invoiceType={invoiceType}
        isIntraStateGst={breakdown.isIntraStateGst}
        currencyCode={selectedCompany?.settings.defaultCurrency ?? 'INR'}
        onAddRow={() => syncItems([...items, makeBlankLineItem(items.length)])}
        onRemoveRow={(id) => syncItems(items.filter((i) => i.id !== id))}
        onUpdateRow={(id, patch) =>
          syncItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))
        }
        itemsError={errors.items?.message as string | undefined}
      />

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          onClick={() => setSubmitMode('DRAFT')}
          className="h-10.5 rounded-xl border border-indigo-300 bg-indigo-50 px-5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
        >
          Save as Draft
        </button>
        <div className="sm:w-48">
          <AuthSubmitButton
            type="submit"
            loading={isSubmitting}
            loadingText="Issuing..."
            onClick={() => setSubmitMode('ISSUED')}
          >
            Issue Invoice
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}

function EditDraftInvoiceFormInner({
  initialInvoice,
  companies,
  customers,
  isSubmitting,
  serverError,
  onSubmitEdit,
  onCancel,
}: EditDraftProps) {
  const [items, setItems] = useState<InvoiceLineItemInput[]>(
    initialInvoice.items.map((li) => ({
      id: li.id,
      description: li.description,
      hsnSacCode: li.hsnSacCode ?? '',
      quantity: li.quantity,
      unit: li.unit,
      rate: li.rate,
      discountType: li.discountType,
      discountValue: li.discountValue,
      taxRate: li.taxRate,
    }))
  );
  const [saveAs, setSaveAs] = useState<'DRAFT' | 'ISSUED'>('DRAFT');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditDraftInvoiceFormValues>({
    resolver: zodResolver(editDraftInvoiceFormSchema),
    defaultValues: {
      customerId: initialInvoice.customerId,
      invoiceDate: initialInvoice.invoiceDate,
      dueDate: initialInvoice.dueDate,
      invoiceType: initialInvoice.invoiceType,
      placeOfSupply: initialInvoice.placeOfSupply,
      referenceNumber: initialInvoice.referenceNumber ?? '',
      purchaseOrderNumber: initialInvoice.purchaseOrderNumber ?? '',
      notes: initialInvoice.notes ?? '',
      termsAndConditions:
        initialInvoice.termsAndConditions ?? DEFAULT_TERMS_AND_CONDITIONS,
      items,
    },
  });

  const invoiceType = watch('invoiceType');
  const placeOfSupply = watch('placeOfSupply');
  const company = companies.find((c) => c.companyId === initialInvoice.companyId);

  const companyCustomers = customers.filter((cust) =>
    cust.associatedCompanies.some((a) => a.companyId === initialInvoice.companyId)
  );

  const syncItems = (next: InvoiceLineItemInput[]) => {
    setItems(next);
    setValue('items', next, { shouldValidate: true });
  };

  const breakdown = calculateInvoiceBreakdown({
    items,
    invoiceType,
    companyStateOfRegistration: initialInvoice.companySnapshot.stateOfRegistration,
    placeOfSupply,
  });

  const onValid = handleSubmit(async (values) => {
    await onSubmitEdit({
      ...values,
      items,
      saveAs,
      customerId: '',
      invoiceDate: '',
      dueDate: '',
      invoiceType: 'GST',
      placeOfSupply: ''
    });
  });

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs">
        <span className="font-semibold text-slate-500">Issuing Company (Locked): </span>
        <span className="font-semibold text-slate-900">
          {initialInvoice.companySnapshot.companyName} ({initialInvoice.companySnapshot.companyCode})
        </span>
        <span className="ml-4 font-semibold text-slate-500">Invoice #: </span>
        <span className="font-mono font-semibold text-slate-900">
          {initialInvoice.invoiceNumber}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FormField
          id="edit-inv-customer"
          label="Customer"
          error={errors.customerId?.message}
          required
        >
          <select id="edit-inv-customer" {...register('customerId')} className={fieldInput}>
            {companyCustomers.map((cust) => (
              <option key={cust.id} value={cust.id}>
                {cust.fullName} ({cust.customerCode})
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="edit-inv-date"
          label="Invoice Date"
          error={errors.invoiceDate?.message}
          required
        >
          <input id="edit-inv-date" type="date" {...register('invoiceDate')} className={fieldInput} />
        </FormField>

        <FormField
          id="edit-inv-due"
          label="Due Date"
          error={errors.dueDate?.message}
          required
        >
          <input id="edit-inv-due" type="date" {...register('dueDate')} className={fieldInput} />
        </FormField>

        <FormField id="edit-inv-type" label="Invoice Type" required>
          <select
            id="edit-inv-type"
            {...register('invoiceType')}
            onChange={(e) => setValue('invoiceType', e.target.value as InvoiceType)}
            className={fieldInput}
          >
            <option value="GST" disabled={company && !company.gst.gstRegistered}>
              GST Invoice
            </option>
            <option value="NON_GST">Non-GST Invoice</option>
          </select>
        </FormField>

        <FormField id="edit-inv-supply" label="Place of Supply" required>
          <select id="edit-inv-supply" {...register('placeOfSupply')} className={fieldInput}>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <InvoiceLineItemsEditor
        items={items}
        calculatedItems={breakdown.lineItems}
        totals={breakdown.totals}
        invoiceType={invoiceType}
        isIntraStateGst={breakdown.isIntraStateGst}
        currencyCode={initialInvoice.companySnapshot.defaultCurrency || 'INR'}
        onAddRow={() => syncItems([...items, makeBlankLineItem(items.length)])}
        onRemoveRow={(id) => syncItems(items.filter((i) => i.id !== id))}
        onUpdateRow={(id, patch) =>
          syncItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))
        }
        itemsError={errors.items?.message as string | undefined}
      />

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          onClick={() => setSaveAs('DRAFT')}
          className="h-10.5 rounded-xl border border-indigo-300 bg-indigo-50 px-5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
        >
          Save Draft
        </button>
        <div className="sm:w-48">
          <AuthSubmitButton
            type="submit"
            loading={isSubmitting}
            loadingText="Issuing..."
            onClick={() => setSaveAs('ISSUED')}
          >
            Issue Invoice
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}