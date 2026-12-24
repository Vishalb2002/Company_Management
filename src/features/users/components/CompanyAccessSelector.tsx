// CompanyAccessSelector.tsx
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { CompanyAccessSummary } from '@/features/users/types/user.types';
import { canRoleUseAllCompaniesToggle } from '@/features/users/utils/permission.utils';
import type { StaffRole } from '@/features/users/types/permission.types';

interface CompanyAccessSelectorProps {
  role: StaffRole;
  companies: ReadonlyArray<CompanyAccessSummary>;
  hasAllCompaniesAccess: boolean;
  selectedCompanyIds: string[];
  disabled?: boolean;
  onToggleAllCompanies: (next: boolean) => void;
  onChangeSelectedCompanyIds: (nextIds: string[]) => void;
}

export function CompanyAccessSelector({
  role,
  companies,
  hasAllCompaniesAccess,
  selectedCompanyIds,
  disabled,
  onToggleAllCompanies,
  onChangeSelectedCompanyIds,
}: CompanyAccessSelectorProps) {
  const [search, setSearch] = useState('');
  const allowAllToggle = canRoleUseAllCompaniesToggle(role);

  const activeCompanies = useMemo(
    () => companies.filter((c) => c.isActive || selectedCompanyIds.includes(c.companyId)),
    [companies, selectedCompanyIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeCompanies;
    return activeCompanies.filter(
      (c) =>
        c.companyName.toLowerCase().includes(q) ||
        (c.companyCode?.toLowerCase().includes(q) ?? false)
    );
  }, [activeCompanies, search]);

  const removeCompany = (companyId: string, companyName: string) => {
    if (disabled) return;
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Remove access to ${companyName}? Historical records remain intact.`)
    ) {
      return;
    }
    onChangeSelectedCompanyIds(selectedCompanyIds.filter((id) => id !== companyId));
  };

  const toggleCompany = (company: CompanyAccessSummary) => {
    if (disabled || !company.isActive) return;
    if (selectedCompanyIds.includes(company.companyId)) {
      removeCompany(company.companyId, company.companyName);
    } else {
      onChangeSelectedCompanyIds([...selectedCompanyIds, company.companyId]);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">Company Access Assignment</h3>
          <p className="text-[11px] text-slate-500">
            Only active companies can be added. Removing access never deletes historical data.
          </p>
        </div>

        {allowAllToggle && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={role === 'SUPER_ADMIN' ? true : hasAllCompaniesAccess}
              disabled={disabled || role === 'SUPER_ADMIN'}
              onChange={(e) => onToggleAllCompanies(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Access all companies</span>
          </label>
        )}
      </div>

      {!hasAllCompaniesAccess && role !== 'SUPER_ADMIN' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {selectedCompanyIds.map((id) => {
              const comp = companies.find((c) => c.companyId === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-800"
                >
                  {comp?.companyName ?? id}
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeCompany(id, comp?.companyName ?? id)}
                    aria-label={`Remove ${comp?.companyName ?? id}`}
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              );
            })}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            disabled={disabled}
            className="h-9 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />

          <div className="max-h-48 space-y-1.5 overflow-y-auto">
            {filtered.map((c) => {
              const checked = selectedCompanyIds.includes(c.companyId);
              return (
                <label
                  key={c.companyId}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                    c.isActive ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50 opacity-60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled || !c.isActive}
                      onChange={() => toggleCompany(c)}
                    />
                    <span className="font-medium text-slate-900">{c.companyName}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
