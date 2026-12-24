import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import { formatAddressSummary } from '@/features/customers/utils/customer.utils';
import { formatInvoiceDate, getInvoiceLifecycleBadge } from '@/features/invoices/utils/invoice.display';
import type { InvoiceListItem } from '@/features/invoices/types/invoice.types';

export function InvoiceDocumentView({ invoice }: { invoice: InvoiceListItem }) {
  const isGst = invoice.invoiceType === 'GST';
  const currency = invoice.companySnapshot.defaultCurrency || 'INR';
  const statusBadge = getInvoiceLifecycleBadge(invoice.effectiveStatus);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:border-0 print:p-0 print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 text-left">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900">{invoice.invoiceNumber}</h2>
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {isGst ? 'Tax Invoice (GST)' : 'Bill of Supply / Non-GST Invoice'}
          </p>
        </div>

        <div className="text-xs text-slate-600 sm:text-right">
          <p>
            Invoice Date: <strong>{formatInvoiceDate(invoice.invoiceDate)}</strong>
          </p>
          <p>
            Due Date: <strong>{formatInvoiceDate(invoice.dueDate)}</strong>
          </p>
          {isGst && (
            <p>
              Place of Supply: <strong>{invoice.placeOfSupply}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Company & Customer Blocks */}
      <div className="grid grid-cols-1 gap-6 border-b border-slate-200 py-5 text-left md:grid-cols-2">
        <div className="space-y-1 text-xs">
          <p className="font-semibold uppercase tracking-wide text-slate-400">From (Company)</p>
          <p className="text-sm font-semibold text-slate-900">
            {invoice.companySnapshot.companyName} ({invoice.companySnapshot.companyCode})
          </p>
          <p className="text-slate-600">{formatAddressSummary(invoice.companySnapshot.address)}</p>
          <p className="text-slate-600">
            {invoice.companySnapshot.contactPhone} &middot; {invoice.companySnapshot.contactEmail}
          </p>
          {isGst && invoice.companySnapshot.gstRegistered && (
            <p className="font-mono text-slate-800">
              GSTIN: {invoice.companySnapshot.gstin || '—'}
            </p>
          )}
        </div>

        <div className="space-y-1 text-xs">
          <p className="font-semibold uppercase tracking-wide text-slate-400">Bill To (Customer)</p>
          <p className="text-sm font-semibold text-slate-900">
            {invoice.customerSnapshot.customerName}
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            Global ID: {invoice.customerSnapshot.customerCode} &middot; Company ID:{' '}
            {invoice.customerSnapshot.companyCustomerCode}
          </p>
          <p className="text-slate-600">
            Billing: {formatAddressSummary(invoice.customerSnapshot.billingAddress)}
          </p>
          <p className="text-slate-600">
            Shipping: {formatAddressSummary(invoice.customerSnapshot.shippingAddress)}
          </p>
          {isGst && invoice.customerSnapshot.gstin && (
            <p className="font-mono text-slate-800">
              Customer GSTIN: {invoice.customerSnapshot.gstin}
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="overflow-x-auto py-5">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Item</th>
              {isGst && <th className="px-2 py-2.5">HSN/SAC</th>}
              <th className="px-2 py-2.5 text-right">Qty</th>
              <th className="px-2 py-2.5 text-right">Rate</th>
              <th className="px-2 py-2.5 text-right">Discount</th>
              {isGst && <th className="px-2 py-2.5 text-right">Taxable</th>}
              {isGst && <th className="px-2 py-2.5 text-right">Tax</th>}
              <th className="px-3 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="px-3 py-2.5 font-medium text-slate-900">{item.description}</td>
                {isGst && (
                  <td className="px-2 py-2.5 font-mono text-slate-600">
                    {item.hsnSacCode || '—'}
                  </td>
                )}
                <td className="px-2 py-2.5 text-right text-slate-700">
                  {item.quantity} {item.unit}
                </td>
                <td className="px-2 py-2.5 text-right text-slate-700">
                  {formatCurrency(item.rate, currency)}
                </td>
                <td className="px-2 py-2.5 text-right text-slate-600">
                  {formatCurrency(item.discountAmount, currency)}
                </td>
                {isGst && (
                  <td className="px-2 py-2.5 text-right text-slate-800">
                    {formatCurrency(item.taxableAmount, currency)}
                  </td>
                )}
                {isGst && (
                  <td className="px-2 py-2.5 text-right text-slate-700">
                    {formatCurrency(item.taxAmount, currency)} ({item.taxRate}%)
                  </td>
                )}
                <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                  {formatCurrency(item.lineTotal, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals Summary */}
      <div className="flex flex-col justify-between gap-6 border-t border-slate-200 pt-5 text-left sm:flex-row">
        <div className="max-w-md space-y-1 text-xs text-slate-600">
          {invoice.notes && (
            <p>
              <strong>Notes:</strong> {invoice.notes}
            </p>
          )}
          {invoice.termsAndConditions && (
            <p>
              <strong>Terms:</strong> {invoice.termsAndConditions}
            </p>
          )}
          {invoice.cancelledReason && (
            <p className="text-rose-700">
              <strong>Cancellation Reason:</strong> {invoice.cancelledReason}
            </p>
          )}
        </div>

        <div className="w-full max-w-xs space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(invoice.totals.subtotal, currency)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Discount</span>
            <span>-{formatCurrency(invoice.totals.totalDiscount, currency)}</span>
          </div>
          {isGst && (
            <>
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value</span>
                <span>{formatCurrency(invoice.totals.totalTaxableValue, currency)}</span>
              </div>
              {invoice.totals.cgstTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>CGST</span>
                  <span>{formatCurrency(invoice.totals.cgstTotal, currency)}</span>
                </div>
              )}
              {invoice.totals.sgstTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>SGST</span>
                  <span>{formatCurrency(invoice.totals.sgstTotal, currency)}</span>
                </div>
              )}
              {invoice.totals.igstTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>IGST</span>
                  <span>{formatCurrency(invoice.totals.igstTotal, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <span>Total Tax</span>
                <span>{formatCurrency(invoice.totals.totalTax, currency)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
            <span>Grand Total</span>
            <span>{formatCurrency(invoice.totals.grandTotal, currency)}</span>
          </div>
          <div className="flex justify-between text-[11px] text-slate-500">
            <span>Demo Paid Summary</span>
            <span>{formatCurrency(invoice.demoPaidAmount, currency)}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold text-rose-600">
            <span>Balance Due</span>
            <span>{formatCurrency(invoice.balanceDue, currency)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}