// src/features/invoices/pages/CreateInvoicePage.tsx
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { INVOICE_ROUTES } from '@/features/invoices/constants/invoice.constants';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useCustomers } from '@/features/customers/hooks/useCustomers';
import { useCreateInvoice } from '@/features/invoices/hooks/useInvoiceMutations';
import { InvoiceForm } from '@/features/invoices/components/InvoiceForm';
import { useToast } from '@/app/providers/AppProviders';
import type { CreateInvoicePayload } from '@/features/invoices/types/invoice.types';

export function CreateInvoicePage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const { data: companies = [] } = useCompanies();
  const { data: customers = [] } = useCustomers();
  const createMutation = useCreateInvoice();

  const handleCreate = async (payload: CreateInvoicePayload) => {
    try {
      const created = await createMutation.mutateAsync(payload);
      pushToast(
        'success',
        `Invoice ${created.invoiceNumber} ${
          created.recordStatus === 'DRAFT' ? 'saved as draft' : 'issued'
        }.`
      );
      navigate(INVOICE_ROUTES.details(created.id), { replace: true });
    } catch {
      // Rendered inside InvoiceForm
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to={INVOICE_ROUTES.list}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Invoices</span>
      </Link>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4 text-left">
          <h2 className="text-lg font-semibold text-slate-900">Create Invoice</h2>
          <p className="mt-1 text-xs text-slate-500">
            Generate a company-scoped GST or Non-GST invoice with automatic sequence numbering.
          </p>
        </div>

        <InvoiceForm
          mode="create"
          companies={companies}
          customers={customers}
          isSubmitting={createMutation.isPending}
          serverError={createMutation.error}
          onSubmitCreate={handleCreate}
          onCancel={() => navigate(INVOICE_ROUTES.list)}
        />
      </div>
    </div>
  );
}