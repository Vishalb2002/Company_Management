// src/features/customers/components/CustomerCompanyTable.tsx
import { Building2, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import { formatPaymentTerms } from '@/features/customers/utils/customer.utils';
import { CompanyAccountStatusBadge } from '@/features/customers/components/CustomerStatusBadge';
import type { EnrichedCompanyAssociation } from '@/features/customers/types/customer.types';

interface CustomerCompanyTableProps {
  associations: EnrichedCompanyAssociation[];
  canAddMore: boolean;
  onAddClick: () => void;
  onEditClick: (assoc: EnrichedCompanyAssociation) => void;
  onToggleAccountStatus: (assoc: EnrichedCompanyAssociation) => void;
  onRemoveClick: (assoc: EnrichedCompanyAssociation) => void;
}

export function CustomerCompanyTable({
  associations,
  canAddMore,
  onAddClick,
  onEditClick,
  onToggleAccountStatus,
  onRemoveClick,
}: CustomerCompanyTableProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 p-5">
        <div className="text-left">
          <h2 className="text-base font-semibold text-slate-900">Associated Companies</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Independent company customer accounts, credit limits, and receivables per entity
          </p>
        </div>

        <button
          type="button"
          disabled={!canAddMore}
          onClick={onAddClick}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Company</span>
        </button>
      </div>

      {associations.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          No company associations active for this customer yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Company
                </th>
                <th scope="col" className="px-4 py-3">
                  Company Customer ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Account Status
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Opening Bal.
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Credit Limit
                </th>
                <th scope="col" className="px-4 py-3">
                  Payment Terms
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Outstanding
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {associations.map((assoc) => (
                <tr key={assoc.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                      <div>
                        <div className="font-medium text-slate-900">{assoc.companyName}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {assoc.companyCode}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                    {assoc.companyCustomerCode}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <CompanyAccountStatusBadge status={assoc.accountStatus} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-slate-700">
                    {formatCurrency(assoc.openingBalance, 'INR')}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-slate-700">
                    {formatCurrency(assoc.creditLimit, 'INR')}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                    {formatPaymentTerms(assoc.paymentTerms)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs font-semibold text-rose-600">
                    {formatCurrency(assoc.outstandingAmount, 'INR')}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditClick(assoc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleAccountStatus(assoc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{assoc.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Reactivate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveClick(assoc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}