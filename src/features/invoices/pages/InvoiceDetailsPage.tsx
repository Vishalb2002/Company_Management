// src/features/invoices/pages/InvoiceDetailsPage.tsx
import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Printer } from 'lucide-react';
import { INVOICE_ROUTES } from '@/features/invoices/constants/invoice.constants';
import { useInvoice } from '@/features/invoices/hooks/useInvoice';
import { InvoiceDocumentView } from '@/features/invoices/components/InvoiceDocumentView';
import {
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';

export function InvoiceDetailsPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const location = useLocation();
  const { data: invoice, isLoading, error, refetch } = useInvoice(invoiceId);

  useEffect(() => {
    const state = location.state as { autoPrint?: boolean } | null;
    if (state?.autoPrint && invoice) {
      const timer = window.setTimeout(() => window.print(), 150);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [location.state, invoice]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <DashboardTableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !invoice) {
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
            error={error ?? new Error('Invoice could not be loaded.')}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to={INVOICE_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Invoices</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {invoice.recordStatus === 'DRAFT' && (
            <Link
              to={INVOICE_ROUTES.edit(invoice.id)}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Draft</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      <InvoiceDocumentView invoice={invoice} />
    </div>
  );
}