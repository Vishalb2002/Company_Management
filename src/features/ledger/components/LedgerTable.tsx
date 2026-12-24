import { Link } from 'react-router-dom';
import { LEDGER_ROUTES } from '@/features/ledger/constants/ledger.constants';
import type { LedgerAccountRow } from '@/features/ledger/types/ledger.types';
import { formatBalanceWithSide, formatLedgerCurrency } from '@/features/ledger/utils/ledger.utils';

interface LedgerTableProps {
  rows: ReadonlyArray<LedgerAccountRow>;
}

export function LedgerTable({ rows }: LedgerTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">No customer ledger accounts found.</p>
        <p className="mt-1 text-xs text-slate-500">
          Adjust company or search filters to view company-specific ledgers.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Global Customer ID</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Company Customer ID</th>
            <th className="px-4 py-3 text-right">Opening Balance</th>
            <th className="px-4 py-3 text-right">Total Debit</th>
            <th className="px-4 py-3 text-right">Total Credit</th>
            <th className="px-4 py-3 text-right">Closing Balance</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {rows.map((row) => (
            <tr key={row.account.customerCompanyAccountId} className="hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                {row.account.customerName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-600">
                {row.account.globalCustomerCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                {row.account.companyName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-indigo-700">
                {row.account.companyCustomerCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatLedgerCurrency(row.openingBalance, row.account.currency)}{' '}
                <span className="text-[10px] text-slate-400">
                  {row.openingBalanceSide === 'CREDIT' ? 'Cr' : 'Dr'}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                {formatLedgerCurrency(row.totalDebit, row.account.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-emerald-700">
                {formatLedgerCurrency(row.totalCredit, row.account.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">
                {formatBalanceWithSide(row.closingBalance, row.account.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link
                  to={LEDGER_ROUTES.customerAccount(row.account.customerCompanyAccountId)}
                  className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  View Ledger
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
