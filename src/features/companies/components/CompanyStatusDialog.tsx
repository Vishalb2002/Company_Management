// src/features/companies/components/CompanyStatusDialog.tsx
import { AlertTriangle, X } from 'lucide-react';
import { getCompanyLifecycleMeta } from '@/features/companies/utils/company.utils';
import type { CompanyRecord } from '@/features/companies/types/company.types';

interface CompanyStatusDialogProps {
  company: CompanyRecord | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (company: CompanyRecord) => void;
}

export function CompanyStatusDialog({
  company,
  isSubmitting,
  onCancel,
  onConfirm,
}: CompanyStatusDialogProps) {
  if (!company) return null;

  const meta = getCompanyLifecycleMeta(company.settings.status);
  const willDeactivate = meta.nextStatus === 'INACTIVE';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-status-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                willDeactivate ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="company-status-dialog-title"
                className="text-base font-semibold text-slate-900"
              >
                {meta.actionLabel} {company.companyName}?
              </h2>
              <p className="font-mono text-xs text-slate-500">{company.companyCode}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
          {willDeactivate ? (
            <>
              <p className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 font-medium text-amber-900">
                Deactivating this company prevents creating new business transactions under it.
              </p>
              <p>
                Historical records are preserved intact: existing customer associations, invoices,
                payments, and ledgers are never deleted.
              </p>
            </>
          ) : (
            <p>
              Activating <strong>{company.companyName}</strong> marks the company eligible for
              active operations once transaction workflows are enabled.
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm(company)}
            className={`rounded-xl px-4 py-2 text-xs font-medium text-white transition disabled:opacity-50 ${
              willDeactivate
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isSubmitting ? 'Saving...' : `Confirm ${meta.actionLabel}`}
          </button>
        </div>
      </div>
    </div>
  );
}