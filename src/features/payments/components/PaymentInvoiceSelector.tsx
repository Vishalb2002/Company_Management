// PaymentInvoiceSelector.tsx
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';

export interface EligibleInvoiceOption {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  statusLabel: string;
  currency: string;
}

interface PaymentInvoiceSelectorProps {
  customerId: string;
  invoices: EligibleInvoiceOption[];
  value: string;
  onChange: (invoiceId: string) => void;
  error?: string;
}

export function PaymentInvoiceSelector({
  customerId,
  invoices,
  value,
  onChange,
  error,
}: PaymentInvoiceSelectorProps) {
  const selected = invoices.find((inv) => inv.id === value);

  return (
    <div className="space-y-2 text-left">
      <label className="block text-xs font-semibold text-slate-700">
        3. Eligible Invoice Selection <span className="text-rose-600">*</span>
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={!customerId}
        className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
      >
        <option value="">
          {customerId
            ? invoices.length > 0
              ? 'Select an open invoice...'
              : 'No unpaid/partially paid issued invoices found'
            : 'Select a customer first'}
        </option>
        {invoices.map((inv) => (
          <option key={inv.id} value={inv.id}>
            {inv.invoiceNumber} ({inv.invoiceDate}) — Due:{' '}
            {formatCurrency(inv.balanceDue, inv.currency)}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {selected && (
        <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs sm:grid-cols-4">
          <div>
            <span className="block text-[10px] uppercase text-slate-400">Invoice Total</span>
            <span className="font-semibold text-slate-900">
              {formatCurrency(selected.grandTotal, selected.currency)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-slate-400">Paid So Far</span>
            <span className="font-semibold text-emerald-700">
              {formatCurrency(selected.paidAmount, selected.currency)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-slate-400">Remaining Balance</span>
            <span className="font-bold text-indigo-700">
              {formatCurrency(selected.balanceDue, selected.currency)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-slate-400">Status</span>
            <span className="font-medium text-slate-700">{selected.statusLabel}</span>
          </div>
        </div>
      )}
    </div>
  );
}