import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus, X } from 'lucide-react';
import { INVOICE_ROUTES } from '@/features/invoices/constants/invoice.constants';
import { useInvoices } from '@/features/invoices/hooks/useInvoices';
import { useCancelInvoice } from '@/features/invoices/hooks/useInvoiceMutations';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { InvoiceSummaryCards } from '@/features/invoices/components/InvoiceSummaryCards';
import { InvoiceFilters } from '@/features/invoices/components/InvoiceFilters';
import { InvoiceTable } from '@/features/invoices/components/InvoiceTable';
import { useToast } from '@/app/providers/AppProviders';
import { normalizeApiError } from '@/lib/api-error';
import type {
  InvoiceLifecycleStatus,
  InvoiceListItem,
  InvoiceType,
} from '@/features/invoices/types/invoice.types';

export function InvoiceListPage() {
  const { data: invoices = [], isLoading, error, refetch } = useInvoices();
  const { data: companies = [] } = useCompanies();
  const cancelMutation = useCancelInvoice();
  const { pushToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | InvoiceType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceLifecycleStatus>('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [cancellingInvoice, setCancellingInvoice] = useState<InvoiceListItem | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerSnapshot.customerName.toLowerCase().includes(q);
      const matchesCompany = companyFilter === 'ALL' || inv.companyId === companyFilter;
      const matchesType = typeFilter === 'ALL' || inv.invoiceType === typeFilter;
      const matchesStatus = statusFilter === 'ALL' || inv.effectiveStatus === statusFilter;
      const matchesFrom = !fromDate || inv.invoiceDate >= fromDate;
      const matchesTo = !toDate || inv.invoiceDate <= toDate;

      return (
        matchesQuery &&
        matchesCompany &&
        matchesType &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [invoices, searchQuery, companyFilter, typeFilter, statusFilter, fromDate, toDate]);

  const handleConfirmCancel = async () => {
    if (!cancellingInvoice) return;
    try {
      await cancelMutation.mutateAsync({
        invoiceId: cancellingInvoice.id,
        reason: cancelReason,
      });
      setCancellingInvoice(null);
      setCancelReason('');
      pushToast('info', `Invoice ${cancellingInvoice.invoiceNumber} marked as Cancelled.`);
    } catch (err) {
      pushToast('error', normalizeApiError(err).message);
    }
  };

  const hasFilters =
    searchQuery.trim().length > 0 ||
    companyFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="text-left">
          <h2 className="text-base font-semibold text-slate-900">Billing &amp; Invoices</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Company-scoped GST and Non-GST invoices with per-company numbering sequences
          </p>
        </div>

        <Link
          to={INVOICE_ROUTES.create}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Invoice</span>
        </Link>
      </div>

      <InvoiceSummaryCards invoices={invoices} />

      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
        <div className="border-b border-slate-200/80 p-4 sm:p-5">
          <InvoiceFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            companyFilter={companyFilter}
            onCompanyChange={setCompanyFilter}
            typeFilter={typeFilter}
            onTypeChange={setTypeFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            fromDate={fromDate}
            onFromDateChange={setFromDate}
            toDate={toDate}
            onToDateChange={setToDate}
            companies={companies.map((c) => ({
              companyId: c.companyId,
              companyName: c.companyName,
              companyCode: c.companyCode,
            }))}
          />
        </div>

        <InvoiceTable
          invoices={filtered}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          onRequestCancel={(inv) => {
            setCancellingInvoice(inv);
            setCancelReason('');
          }}
          hasFilters={hasFilters}
        />
      </div>

      {cancellingInvoice && (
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
                    Cancel {cancellingInvoice.invoiceNumber}?
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cancelled invoices remain visible in billing history.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancellingInvoice(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-1.5">
              <label
                htmlFor="cancel-reason-input"
                className="block text-xs font-medium text-slate-700"
              >
                Reason (optional)
              </label>
              <input
                id="cancel-reason-input"
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Duplicate entry or order cancelled"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs text-slate-900"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancellingInvoice(null)}
                disabled={cancelMutation.isPending}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep Invoice
              </button>
              <button
                type="button"
                disabled={cancelMutation.isPending}
                onClick={handleConfirmCancel}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}