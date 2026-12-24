// src/features/invoices/components/InvoiceLineItemsEditor.tsx
import { Plus, Trash2 } from 'lucide-react';
import { COMMON_GST_RATES, COMMON_UNITS } from '@/features/invoices/constants/invoice.constants';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type {
  CalculatedLineItem,
  DiscountType,
  InvoiceLineItemInput,
  InvoiceTotalsSummary,
  InvoiceType,
} from '@/features/invoices/types/invoice.types';

interface InvoiceLineItemsEditorProps {
  items: InvoiceLineItemInput[];
  calculatedItems: CalculatedLineItem[];
  totals: InvoiceTotalsSummary;
  invoiceType: InvoiceType;
  isIntraStateGst: boolean;
  currencyCode: string;
  onAddRow: () => void;
  onRemoveRow: (id: string) => void;
  onUpdateRow: (id: string, patch: Partial<InvoiceLineItemInput>) => void;
  itemsError?: string;
}

const cellInput =
  'h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function InvoiceLineItemsEditor({
  items,
  calculatedItems,
  totals,
  invoiceType,
  isIntraStateGst,
  currencyCode,
  onAddRow,
  onRemoveRow,
  onUpdateRow,
  itemsError,
}: InvoiceLineItemsEditorProps) {
  const calcMap = new Map(calculatedItems.map((c) => [c.id, c]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div className="text-left">
          <h3 className="text-sm font-semibold text-slate-900">D. Invoice Items</h3>
          <p className="text-xs text-slate-500">
            {invoiceType === 'GST'
              ? `GST tax mode: ${
                  isIntraStateGst ? 'Intra-State (CGST + SGST split)' : 'Inter-State (IGST)'
                }`
              : 'Non-GST mode: GST and tax columns are not calculated or applied'}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddRow}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Item</span>
        </button>
      </div>

      {itemsError && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {itemsError}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-[980px] divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Item / Description *</th>
              {invoiceType === 'GST' && <th className="w-24 px-2 py-2.5">HSN/SAC</th>}
              <th className="w-20 px-2 py-2.5">Qty *</th>
              <th className="w-24 px-2 py-2.5">Unit</th>
              <th className="w-28 px-2 py-2.5">Rate *</th>
              <th className="w-28 px-2 py-2.5">Disc. Type</th>
              <th className="w-24 px-2 py-2.5">Disc. Val</th>
              {invoiceType === 'GST' && <th className="w-24 px-2 py-2.5">GST %</th>}
              {invoiceType === 'GST' && (
                <th className="w-28 px-2 py-2.5 text-right">Taxable</th>
              )}
              {invoiceType === 'GST' && <th className="w-24 px-2 py-2.5 text-right">Tax</th>}
              <th className="w-28 px-3 py-2.5 text-right">Line Total</th>
              <th className="w-12 px-2 py-2.5 text-center">Del</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((row) => {
              const calc = calcMap.get(row.id);
              return (
                <tr key={row.id} className="align-top">
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={row.description}
                      placeholder="Item or service description"
                      onChange={(e) => onUpdateRow(row.id, { description: e.target.value })}
                      className={cellInput}
                    />
                  </td>
                  {invoiceType === 'GST' && (
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.hsnSacCode ?? ''}
                        placeholder="HSN/SAC"
                        onChange={(e) => onUpdateRow(row.id, { hsnSacCode: e.target.value })}
                        className={`${cellInput} font-mono`}
                      />
                    </td>
                  )}
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min={0.01}
                      step="any"
                      value={row.quantity}
                      onChange={(e) =>
                        onUpdateRow(row.id, { quantity: Number(e.target.value) || 0 })
                      }
                      className={cellInput}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <select
                      value={row.unit}
                      onChange={(e) => onUpdateRow(row.id, { unit: e.target.value })}
                      className={cellInput}
                    >
                      {COMMON_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.rate}
                      onChange={(e) =>
                        onUpdateRow(row.id, { rate: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className={cellInput}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <select
                      value={row.discountType}
                      onChange={(e) =>
                        onUpdateRow(row.id, { discountType: e.target.value as DiscountType })
                      }
                      className={cellInput}
                    >
                      <option value="PERCENTAGE">% Off</option>
                      <option value="FIXED">Fixed</option>
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.discountValue}
                      onChange={(e) =>
                        onUpdateRow(row.id, {
                          discountValue: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={cellInput}
                    />
                  </td>
                  {invoiceType === 'GST' && (
                    <td className="px-2 py-2">
                      <select
                        value={row.taxRate}
                        onChange={(e) =>
                          onUpdateRow(row.id, { taxRate: Number(e.target.value) || 0 })
                        }
                        className={cellInput}
                      >
                        {COMMON_GST_RATES.map((r) => (
                          <option key={r} value={r}>
                            {r}%
                          </option>
                        ))}
                      </select>
                    </td>
                  )}
                  {invoiceType === 'GST' && (
                    <td className="whitespace-nowrap px-2 py-4 text-right font-medium text-slate-800">
                      {formatCurrency(calc?.taxableAmount ?? 0, currencyCode)}
                    </td>
                  )}
                  {invoiceType === 'GST' && (
                    <td className="whitespace-nowrap px-2 py-4 text-right text-slate-700">
                      {formatCurrency(calc?.taxAmount ?? 0, currencyCode)}
                    </td>
                  )}
                  <td className="whitespace-nowrap px-3 py-4 text-right font-semibold text-slate-900">
                    {formatCurrency(calc?.lineTotal ?? 0, currencyCode)}
                  </td>
                  <td className="px-2 py-3 text-center">
                    <button
                      type="button"
                      disabled={items.length <= 1}
                      onClick={() => onRemoveRow(row.id)}
                      aria-label="Remove item row"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Subtotal & Tax Breakdown Panel */}
      <div className="flex justify-end">
        <div className="w-full max-w-sm space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium text-slate-900">
              {formatCurrency(totals.subtotal, currencyCode)}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Total Discount</span>
            <span className="font-medium text-slate-900">
              -{formatCurrency(totals.totalDiscount, currencyCode)}
            </span>
          </div>

          {invoiceType === 'GST' && (
            <>
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value</span>
                <span className="font-medium text-slate-900">
                  {formatCurrency(totals.totalTaxableValue, currencyCode)}
                </span>
              </div>
              {isIntraStateGst ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST</span>
                    <span>{formatCurrency(totals.cgstTotal, currencyCode)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST</span>
                    <span>{formatCurrency(totals.sgstTotal, currencyCode)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST</span>
                  <span>{formatCurrency(totals.igstTotal, currencyCode)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <span>Total Tax</span>
                <span className="font-medium">{formatCurrency(totals.totalTax, currencyCode)}</span>
              </div>
            </>
          )}

          <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-semibold text-slate-900">
            <span>Grand Total</span>
            <span>{formatCurrency(totals.grandTotal, currencyCode)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}