// PaymentCustomerSelector.tsx
export interface CompanyAssociatedCustomerOption {
  customerId: string;
  customerCode: string;
  companyCustomerCode: string;
  fullName: string;
  mobile?: string;
}

interface PaymentCustomerSelectorProps {
  companyId: string;
  customers: CompanyAssociatedCustomerOption[];
  value: string;
  onChange: (customerId: string) => void;
  error?: string;
}

export function PaymentCustomerSelector({
  companyId,
  customers,
  value,
  onChange,
  error,
}: PaymentCustomerSelectorProps) {
  const selected = customers.find((c) => c.customerId === value);

  return (
    <div className="space-y-2 text-left">
      <label className="block text-xs font-semibold text-slate-700">
        2. Customer Selection <span className="text-rose-600">*</span>
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={!companyId}
        className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
      >
        <option value="">
          {companyId ? 'Select customer for this company...' : 'Select a company first'}
        </option>
        {customers.map((c) => (
          <option key={c.customerId} value={c.customerId}>
            {c.fullName} — {c.companyCustomerCode}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {selected && (
        <div className="rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
          Global ID: <span className="font-mono">{selected.customerCode}</span> &middot; Company ID:{' '}
          <span className="font-mono">{selected.companyCustomerCode}</span>
          {selected.mobile ? ` · Mobile: ${selected.mobile}` : ''}
        </div>
      )}
    </div>
  );
}