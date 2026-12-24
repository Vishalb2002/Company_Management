// src/features/invoices/components/InvoiceTable.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Ban, Eye, Pencil, Printer } from 'lucide-react';
import { INVOICE_ROUTES } from '@/features/invoices/constants/invoice.constants';
import { formatInvoiceDate, getInvoiceLifecycleBadge } from '@/features/invoices/utils/invoice.display';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import {
  DashboardEmptyState,
  DashboardSectionError,
  DashboardTableSkeleton,
} from '@/features/dashboard/components/DashboardSectionState';
import type { InvoiceListItem } from '@/features/invoices/types/invoice.types';

interface InvoiceTableProps {
  invoices: InvoiceListItem[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onRequestCancel: (invoice: InvoiceListItem) => void;
  hasFilters?: boolean;
}

type SortColumn = 'invoiceNumber' | 'invoiceDate' | 'dueDate' | 'grandTotal' | 'balanceDue';
const PAGE_SIZE = 7;

export function InvoiceTable({
  invoices,
  isLoading,
  error,
  onRetry,
  onRequestCancel,
  hasFilters = false,
}: InvoiceTableProps) {
  const [sortCol, setSortCol] = useState<SortColumn>('invoiceDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const toggleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortAsc((v) => !v);
    } else {
      setSortCol(col);
      setSortAsc(true);
    }
    setPage(1);
  };

  const sorted = useMemo(() => {
    const copy = [...invoices];
    copy.sort((a, b) => {
      let delta = 0;
      if (sortCol === 'invoiceNumber') {
        delta = a.invoiceNumber.localeCompare(b.invoiceNumber);
      } else if (sortCol === 'dueDate') {
        delta = a.dueDate.localeCompare(b.dueDate);
      } else if (sortCol === 'grandTotal') {
        delta = a.totals.grandTotal - b.totals.grandTotal;
      } else if (sortCol === 'balanceDue') {
        delta = a.balanceDue - b.balanceDue;
      } else {
        delta = a.invoiceDate.localeCompare(b.invoiceDate);
      }
      return sortAsc ? delta : -delta;
    });
    return copy;
  }, [invoices, sortCol, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return sorted.slice(start, start + PAGE_SIZE);
  }, [sorted, safePage]);

  if (isLoading) return <DashboardTableSkeleton rows={5} />;
  if (error) return <DashboardSectionError error={error} onRetry={onRetry} />;

  if (invoices.length === 0) {
    return (
      <DashboardEmptyState
        title={hasFilters ? 'No matching invoices' : 'No invoices created yet'}
        description={
          hasFilters
            ? 'Adjust your search term, company filter, status, or date range.'
            : 'Create a GST or Non-GST invoice for an active company to get started.'
        }
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('invoiceNumber')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Invoice #</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Company
              </th>
              <th scope="col" className="px-4 py-3">
                Customer
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('invoiceDate')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Invoice Date</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('dueDate')}
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Due Date</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Type
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('grandTotal')}
                  className="ml-auto inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Amount</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Paid (Demo)
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('balanceDue')}
                  className="ml-auto inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900"
                >
                  <span>Balance Due</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((inv) => {
              const badge = getInvoiceLifecycleBadge(inv.effectiveStatus);
              const currency = inv.companySnapshot.defaultCurrency || 'INR';
              const canEdit = inv.recordStatus === 'DRAFT';
              const canCancel = inv.recordStatus !== 'CANCELLED';

              return (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="text-xs font-medium text-slate-900">
                      {inv.companySnapshot.companyName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {inv.companySnapshot.companyCode}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="text-xs font-medium text-slate-800">
                      {inv.customerSnapshot.customerName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {inv.customerSnapshot.companyCustomerCode}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {formatInvoiceDate(inv.invoiceDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {formatInvoiceDate(inv.dueDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        inv.invoiceType === 'GST'
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {inv.invoiceType === 'GST' ? 'GST' : 'Non-GST'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs font-semibold text-slate-900">
                    {formatCurrency(inv.totals.grandTotal, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-slate-600">
                    {formatCurrency(inv.demoPaidAmount, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs font-semibold text-rose-600">
                    {formatCurrency(inv.balanceDue, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Link
                        to={INVOICE_ROUTES.details(inv.id)}
                        title="View invoice"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      {canEdit && (
                        <Link
                          to={INVOICE_ROUTES.edit(inv.id)}
                          title="Edit draft invoice"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      )}
                      <Link
                        to={INVOICE_ROUTES.details(inv.id)}
                        state={{ autoPrint: true }}
                        title="Print / download invoice"
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => onRequestCancel(inv)}
                          title="Cancel invoice"
                          className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50/60 p-1.5 text-rose-700 hover:bg-rose-100"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sorted.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, sorted.length)} of {sorted.length} invoices
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}