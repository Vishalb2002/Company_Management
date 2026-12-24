import type { LedgerSummary } from '@/features/ledger/types/ledger.types';
import { formatBalanceWithSide, formatLedgerCurrency } from '@/features/ledger/utils/ledger.utils';

interface LedgerSummaryCardsProps {
  summary: LedgerSummary;
  showAccountCount?: boolean;
}

export function LedgerSummaryCards({
  summary,
  showAccountCount = true,
}: LedgerSummaryCardsProps) {
  const currency = summary.currency || 'INR';

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {showAccountCount ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Customer Accounts
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{summary.accountCount}</p>
          <p className="mt-1 text-[11px] text-slate-400">Company-isolated ledger accounts</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Opening Balance
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {formatLedgerCurrency(summary.openingBalance, currency)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Historical account opening</p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Total Debit
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">
          {formatLedgerCurrency(summary.totalDebit, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Invoices &amp; debit adjustments</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-left">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Total Credit
        </p>
        <p className="mt-1.5 text-2xl font-bold text-emerald-700">
          {formatLedgerCurrency(summary.totalCredit, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">Valid payments &amp; credit adjustments</p>
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 text-left">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
          Total Outstanding Balance
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">
          {formatBalanceWithSide(summary.closingBalance, currency)}
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          {summary.closingBalanceSide === 'DEBIT'
            ? 'Receivable from customer'
            : summary.closingBalanceSide === 'CREDIT'
              ? 'Advance / credit balance'
              : 'Settled'}
        </p>
      </div>
    </div>
  );
}
