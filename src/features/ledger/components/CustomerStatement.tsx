import { Printer } from 'lucide-react';
import type { CustomerStatementData } from '@/features/ledger/types/ledger.types';
import { formatBalanceWithSide, formatLedgerCurrency } from '@/features/ledger/utils/ledger.utils';

interface CustomerStatementProps {
  statement: CustomerStatementData;
}

export function CustomerStatement({ statement }: CustomerStatementProps) {
  const { account, period, entries } = statement;
  const currency = account.currency || 'INR';

  return (
    <section
      aria-label="Customer account statement"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-left print:rounded-none print:border-0 print:p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
            Statement of Account
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">{account.companyName}</h2>
          {account.companyAddress && (
            <p className="text-xs text-slate-600">{account.companyAddress}</p>
          )}
          {account.companyGstin && (
            <p className="font-mono text-[11px] text-slate-500">GSTIN: {account.companyGstin}</p>
          )}
        </div>

        <div className="text-right">
          <button
            type="button"
            onClick={() => window.print()}
            className="mb-2 inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700 print:hidden"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
          <p className="text-xs font-medium text-slate-700">
            Period: {period.fromDate || 'Beginning'} to {period.toDate || 'Present'}
          </p>
          <p className="text-[11px] text-slate-400">
            Generated: {new Date(statement.generatedAt).toLocaleDateString('en-IN')}
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-[10px] font-semibold uppercase text-slate-400">Customer</span>
          <p className="mt-0.5 font-semibold text-slate-900">{account.customerName}</p>
          <p className="font-mono text-[11px] text-slate-500">
            Global: {account.globalCustomerCode} &middot; Account: {account.companyCustomerCode}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] uppercase text-slate-400">Period Opening</span>
            <p className="font-semibold text-slate-900">
              {formatBalanceWithSide(statement.periodOpeningBalance, currency)}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400">Closing Balance</span>
            <p className="font-bold text-indigo-700">
              {formatBalanceWithSide(statement.closingBalance, currency)}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2.5 text-left">Date</th>
              <th className="px-3 py-2.5 text-left">Reference</th>
              <th className="px-3 py-2.5 text-left">Type</th>
              <th className="px-3 py-2.5 text-left">Description</th>
              <th className="px-3 py-2.5 text-right">Debit</th>
              <th className="px-3 py-2.5 text-right">Credit</th>
              <th className="px-3 py-2.5 text-right">Running Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr key={entry.id} className="break-inside-avoid">
                <td className="whitespace-nowrap px-3 py-2">{entry.transactionDate}</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono">{entry.referenceNumber}</td>
                <td className="whitespace-nowrap px-3 py-2">{entry.transactionType}</td>
                <td className="px-3 py-2">{entry.description}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {entry.debit > 0 ? formatLedgerCurrency(entry.debit, currency) : '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right text-emerald-700">
                  {entry.credit > 0 ? formatLedgerCurrency(entry.credit, currency) : '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right font-semibold">
                  {formatBalanceWithSide(entry.runningBalance, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-6 border-t border-slate-200 pt-4 text-xs">
        <span>
          Total Debit: <strong>{formatLedgerCurrency(statement.totalDebit, currency)}</strong>
        </span>
        <span>
          Total Credit:{' '}
          <strong className="text-emerald-700">
            {formatLedgerCurrency(statement.totalCredit, currency)}
          </strong>
        </span>
        <span>
          Closing Balance:{' '}
          <strong>{formatBalanceWithSide(statement.closingBalance, currency)}</strong>
        </span>
      </div>
    </section>
  );
}
