// src/features/customers/components/CustomerCompanyAssignment.tsx
import { useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { PAYMENT_TERMS_OPTIONS } from '@/features/customers/constants/customer.constants';
import { formatCompanyCustomerCode } from '@/features/customers/utils/customer.utils';
import type { CompanyRecord } from '@/features/companies/types/company.types';
import type { InitialCompanyAssignmentInput } from '@/features/customers/types/customer.types';

interface CustomerCompanyAssignmentProps {
  companies: CompanyRecord[];
  assignments: InitialCompanyAssignmentInput[];
  onChangeAssignments: (next: InitialCompanyAssignmentInput[]) => void;
  errorMessage?: string;
}

const compactInput =
  'h-9.5 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CustomerCompanyAssignment({
  companies,
  assignments,
  onChangeAssignments,
  errorMessage,
}: CustomerCompanyAssignmentProps) {
  const activeCompanies = companies.filter((c) => c.settings.status === 'ACTIVE');
  const assignedIds = new Set(assignments.map((a) => a.companyId));
  const availableCompanies = activeCompanies.filter((c) => !assignedIds.has(c.companyId));

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  const effectiveCompanyId =
    selectedCompanyId && availableCompanies.some((c) => c.companyId === selectedCompanyId)
      ? selectedCompanyId
      : (availableCompanies[0]?.companyId ?? '');

  const handleAddCompany = () => {
    if (!effectiveCompanyId) return;
    const company = activeCompanies.find((c) => c.companyId === effectiveCompanyId);
    if (!company) return;
    if (assignedIds.has(company.companyId)) return;

    const seq = assignments.length + 1;
    const nextItem: InitialCompanyAssignmentInput = {
      companyId: company.companyId,
      companyCustomerCode: formatCompanyCustomerCode(company.companyCode, seq),
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 100000,
      paymentTerms: 'NET_30',
    };

    onChangeAssignments([...assignments, nextItem]);
    setSelectedCompanyId('');
  };

  const handleRemove = (companyId: string) => {
    onChangeAssignments(assignments.filter((a) => a.companyId !== companyId));
  };

  const updateRow = (
    companyId: string,
    patch: Partial<InitialCompanyAssignmentInput>
  ) => {
    onChangeAssignments(
      assignments.map((a) => (a.companyId === companyId ? { ...a, ...patch } : a))
    );
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">C. Company Assignment</h3>
        <p className="text-xs text-slate-500">
          Link this customer to one or more active companies with independent account settings
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1 text-left">
          <label
            htmlFor="assign-company-select"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Select Active Company
          </label>
          <select
            id="assign-company-select"
            value={effectiveCompanyId}
            disabled={availableCompanies.length === 0}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            className={compactInput}
          >
            {availableCompanies.length === 0 ? (
              <option value="">No additional active companies available</option>
            ) : (
              availableCompanies.map((c) => (
                <option key={c.companyId} value={c.companyId}>
                  {c.companyName} ({c.companyCode})
                </option>
              ))
            )}
          </select>
        </div>

        <button
          type="button"
          disabled={!effectiveCompanyId || availableCompanies.length === 0}
          onClick={handleAddCompany}
          className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Assign Company</span>
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {errorMessage}
        </p>
      )}

      {assignments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
          No company assigned yet. Select an active company above to generate a company-specific
          customer ID.
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((row) => {
            const company = companies.find((c) => c.companyId === row.companyId);
            return (
              <div
                key={row.companyId}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-left">
                    <Building2 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900">
                      {company?.companyName ?? row.companyId}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                      {row.companyCustomerCode}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(row.companyId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1 text-left">
                    <label className="block text-[11px] font-semibold uppercase text-slate-600">
                      Account Status
                    </label>
                    <select
                      value={row.accountStatus}
                      onChange={(e) =>
                        updateRow(row.companyId, {
                          accountStatus: e.target.value as 'ACTIVE' | 'INACTIVE',
                        })
                      }
                      className={compactInput}
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="block text-[11px] font-semibold uppercase text-slate-600">
                      Opening Balance (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={row.openingBalance}
                      onChange={(e) =>
                        updateRow(row.companyId, {
                          openingBalance: Number(e.target.value) || 0,
                        })
                      }
                      className={compactInput}
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="block text-[11px] font-semibold uppercase text-slate-600">
                      Credit Limit (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="100"
                      value={row.creditLimit}
                      onChange={(e) =>
                        updateRow(row.companyId, {
                          creditLimit: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={compactInput}
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="block text-[11px] font-semibold uppercase text-slate-600">
                      Payment Terms
                    </label>
                    <select
                      value={row.paymentTerms}
                      onChange={(e) =>
                        updateRow(row.companyId, {
                          paymentTerms: e.target.value as InitialCompanyAssignmentInput['paymentTerms'],
                        })
                      }
                      className={compactInput}
                    >
                      {PAYMENT_TERMS_OPTIONS.map((pt) => (
                        <option key={pt.value} value={pt.value}>
                          {pt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}