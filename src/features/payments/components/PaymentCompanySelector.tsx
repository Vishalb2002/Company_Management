// PaymentCompanySelector.tsx
interface CompanyItem {
  companyId: string;
  companyName: string;
  companyCode: string;
  gstin?: string;
  isActive: boolean;
}

interface PaymentCompanySelectorProps {
  companies: CompanyItem[];
  value: string;
  onChange: (companyId: string) => void;
  error?: string;
}

export function PaymentCompanySelector({
  companies,
  value,
  onChange,
  error,
}: PaymentCompanySelectorProps) {
  const selected = companies.find((c) => c.companyId === value);

  return (
    <div className="space-y-2 text-left">
      <label className="block text-xs font-semibold text-slate-700">
        1. Company Selection <span className="text-rose-600">*</span>
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
      >
        <option value="">Choose an active company...</option>
        {companies
          .filter((c) => c.isActive)
          .map((c) => (
            <option key={c.companyId} value={c.companyId}>
              {c.companyName} ({c.companyCode})
            </option>
          ))}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {selected && (
        <p className="text-[11px] text-slate-500">
          Code: <span className="font-mono">{selected.companyCode}</span>
          {selected.gstin ? ` · GSTIN: ${selected.gstin}` : ''}
        </p>
      )}
    </div>
  );
}