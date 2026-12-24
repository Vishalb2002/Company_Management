import type {
  AgeingSummaryRow,
  CompanyAgeingBreakdown,
} from '@/features/outstanding/types/outstanding.types';
import { formatMoney } from '@/features/outstanding/utils/outstanding.utils';

interface AgeingSummaryProps {
  overall: ReadonlyArray<AgeingSummaryRow>;
  byCompany?: ReadonlyArray<CompanyAgeingBreakdown>;
  currency?: string;
}

export function AgeingSummary({ overall, byCompany = [], currency = 'INR' }: AgeingSummaryProps) {
  const maxAmount = Math.max(1, ...overall.map((r) => r.outstandingAmount));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left">
          <h3 className="text-sm font-semibold text-slate-900">Overall Ageing Summary</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Ageing Category</th>
                  <th className="px-3 py-2 text-right">Invoice Count</th>
                  <th className="px-3 py-2 text-right">Outstanding Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overall.map((row) => (
                  <tr key={row.bucket}>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{row.label}</td>
                    <td className="px-3 py-2.5 text-right">{row.invoiceCount}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {formatMoney(row.outstandingAmount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left">
          <h3 className="text-sm font-semibold text-slate-900">Ageing Visualization</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Relative outstanding exposure by due-date ageing bucket.
          </p>
          <div className="mt-4 space-y-3">
            {overall.map((row) => {
              const widthPct = Math.round((row.outstandingAmount / maxAmount) * 100);
              return (
                <div key={row.bucket} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{row.label}</span>
                    <span className="font-semibold text-slate-900">
                      {formatMoney(row.outstandingAmount, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        row.bucket === 'NOT_YET_DUE'
                          ? 'bg-emerald-500'
                          : row.bucket === 'DAYS_90_PLUS'
                            ? 'bg-rose-600'
                            : 'bg-indigo-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {byCompany.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left">
          <h3 className="text-sm font-semibold text-slate-900">Company-Wise Ageing Summary</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Company</th>
                  <th className="px-3 py-2 text-right">Not Yet Due</th>
                  <th className="px-3 py-2 text-right">1–30 Days</th>
                  <th className="px-3 py-2 text-right">31–60 Days</th>
                  <th className="px-3 py-2 text-right">61–90 Days</th>
                  <th className="px-3 py-2 text-right">Above 90 Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byCompany.map((comp) => {
                  const getAmt = (b: AgeingSummaryRow['bucket']) =>
                    comp.rows.find((r) => r.bucket === b)?.outstandingAmount ?? 0;
                  return (
                    <tr key={comp.companyId}>
                      <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-900">
                        {comp.companyName}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right text-emerald-700">
                        {formatMoney(getAmt('NOT_YET_DUE'), currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        {formatMoney(getAmt('DAYS_1_30'), currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        {formatMoney(getAmt('DAYS_31_60'), currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        {formatMoney(getAmt('DAYS_61_90'), currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold text-rose-700">
                        {formatMoney(getAmt('DAYS_90_PLUS'), currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
