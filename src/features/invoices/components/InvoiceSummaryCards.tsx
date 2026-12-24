import { CheckCircle2, ClockAlert, FileSpreadsheet, IndianRupee } from 'lucide-react';
import { DashboardStatCard } from '@/features/dashboard/components/DashboardStatCard';
import { formatCompactNumber, formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { InvoiceListItem } from '@/features/invoices/types/invoice.types';

export function InvoiceSummaryCards({ invoices }: { invoices: InvoiceListItem[] }) {
  const nonCancelled = invoices.filter((i) => i.effectiveStatus !== 'CANCELLED');

  const totalInvoices = invoices.length;
  const totalInvoiceValue = nonCancelled.reduce((sum, i) => sum + i.totals.grandTotal, 0);
  const outstandingAmount = nonCancelled.reduce((sum, i) => sum + i.balanceDue, 0);
  const paidInvoiceValue = invoices
    .filter((i) => i.effectiveStatus === 'PAID')
    .reduce((sum, i) => sum + i.totals.grandTotal, 0);

  return (
    <section aria-labelledby="invoice-summary-heading" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="invoice-summary-heading" className="text-sm font-semibold text-slate-900">
          Billing Summary
        </h2>
        <span className="text-[11px] text-slate-500">
          Invoice totals exclude cancelled records; demo payment figures are non-verified summaries
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total Invoices"
          value={formatCompactNumber(totalInvoices)}
          icon={FileSpreadsheet}
          accentClassName="bg-indigo-50 text-indigo-600"
        />
        <DashboardStatCard
          label="Total Invoice Value"
          value={formatCurrency(totalInvoiceValue, 'INR')}
          icon={IndianRupee}
          accentClassName="bg-violet-50 text-violet-600"
        />
        <DashboardStatCard
          label="Outstanding Amount"
          value={formatCurrency(outstandingAmount, 'INR')}
          icon={ClockAlert}
          accentClassName="bg-rose-50 text-rose-600"
        />
        <DashboardStatCard
          label="Paid Invoice Value"
          value={formatCurrency(paidInvoiceValue, 'INR')}
          icon={CheckCircle2}
          accentClassName="bg-emerald-50 text-emerald-600"
        />
      </div>
    </section>
  );
}