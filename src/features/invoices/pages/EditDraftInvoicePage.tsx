// src/features/invoices/pages/EditDraftInvoicePage.tsx
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { INVOICE_ROUTES } from '@/features/invoices/constants/invoice.constants';
import { useInvoice } from '@/features/invoices/hooks/useInvoice';
import { useUpdateDraftInvoice } from '@/features/invoices/hooks/useInvoiceMutations';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useCustomers } from '@/features/customers/hooks/useCustomers';
import { InvoiceForm } from '@/features/invoices/components/InvoiceForm';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import { useToast } from '@/app/providers/AppProviders';
import type { UpdateDraftInvoicePayload } from '@/features/invoices/types/invoice.types';

export function EditDraftInvoicePage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const { data: invoice, isLoading, error, refetch } = useInvoice(invoiceId);
  const { data: companies = [] } = useCompanies();
  const { data: customers = [] } = useCustomers();
  const updateMutation = useUpdateDraftInvoice(invoiceId ?? '');

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <DashboardTableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !invoice || !invoiceId) {
    return (
      <div className="space-y-4">
        <Link
          to={INVOICE_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Invoices</span>
        </Link>
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <DashboardSectionError
            error={error ?? new Error('Draft invoice could not be loaded.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  if (invoice.recordStatus !== 'DRAFT') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-left text-xs text-amber-900">
        Only <strong>Draft</strong> invoices can be edited. This invoice is{' '}
        <strong>{invoice.effectiveStatus}</strong>.{' '}
        <Link to={INVOICE_ROUTES.details(invoice.id)} className="ml-2 font-semibold underline">
          View Invoice
        </Link>
      </div>
    );
  }

  const handleSaveDraft = async (payload: UpdateDraftInvoicePayload) => {
    try {
      const updated = await updateMutation.mutateAsync(payload);
      pushToast(
        'success',
        `Invoice ${updated.invoiceNumber} ${
          updated.recordStatus === 'ISSUED' ? 'issued' : 'updated as draft'
        }.`
      );
      navigate(INVOICE_ROUTES.details(updated.id), { replace: true });
    } catch {
      // Handled inside InvoiceForm
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to={INVOICE_ROUTES.details(invoice.id)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Invoice</span>
      </Link>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Edit Draft Invoice</h2>
          <p className="mt-1 text-xs text-slate-500">
            Update draft line items, dates, or customer before issuing.
          </p>
        </div>

        <InvoiceForm
          mode="edit-draft"
          initialInvoice={invoice}
          companies={companies}
          customers={customers}
          isSubmitting={updateMutation.isPending}
          serverError={updateMutation.error}
          onSubmitEdit={handleSaveDraft}
          onCancel={() => navigate(INVOICE_ROUTES.details(invoice.id))}
        />
      </div>
    </div>
  );
}