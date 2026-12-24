import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { LEDGER_ROUTES } from '@/features/ledger/constants/ledger.constants';
import { useCustomerLedger } from '@/features/ledger/hooks/useCustomerLedger';
import {
  useCreateLedgerAdjustment,
  useCustomerStatement,
} from '@/features/ledger/hooks/useLedger';
import { LedgerSummaryCards } from '@/features/ledger/components/LedgerSummaryCards';
import { LedgerAdjustmentForm } from '@/features/ledger/components/LedgerAdjustmentForm';
import { CustomerStatement } from '@/features/ledger/components/CustomerStatement';
import type {
  CreateLedgerAdjustmentPayload,
  LedgerTransactionType,
} from '@/features/ledger/types/ledger.types';
import { formatBalanceWithSide, formatLedgerCurrency } from '@/features/ledger/utils/ledger.utils';

export function CustomerLedgerPage() {
  const { customerCompanyAccountId } = useParams<{ customerCompanyAccountId: string }>();

  const [transactionType, setTransactionType] = useState<'ALL' | LedgerTransactionType>('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showStatement, setShowStatement] = useState(false);
  const [adjustmentError, setAdjustmentError] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useCustomerLedger(customerCompanyAccountId, {
    transactionType,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
  });

  const { data: statement } = useCustomerStatement(
    showStatement ? customerCompanyAccountId : undefined,
    {
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
    }
  );

  const adjustmentMutation = useCreateLedgerAdjustment();

  const handleAdjustmentSubmit = async (payload: CreateLedgerAdjustmentPayload) => {
    setAdjustmentError(null);
    try {
      await adjustmentMutation.mutateAsync(payload);
    } catch (err) {
      setAdjustmentError(
        err instanceof Error ? err.message : 'Unable to post ledger adjustment.'
      );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500">
        Loading customer ledger...
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-left text-xs text-rose-700">
        <p className="font-semibold">Ledger account unavailable</p>
        <p>{error instanceof Error ? error.message : 'Account not found.'}</p>
        <Link
          to={LEDGER_ROUTES.overview}
          className="inline-flex rounded-xl bg-rose-700 px-3.5 py-1.5 font-medium text-white"
        >
          Back to Ledger Overview
        </Link>
      </div>
    );
  }

  const { account, summary, entries } = data;

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link
          to={LEDGER_ROUTES.overview}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Ledger Overview</span>
        </Link>

        <button
          type="button"
          onClick={() => setShowStatement((prev) => !prev)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showStatement ? 'Hide Statement' : 'Generate Statement'}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{account.customerName}</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Global ID: <span className="font-mono">{account.globalCustomerCode}</span> &middot;
              Company: <strong>{account.companyName}</strong> &middot; Account ID:{' '}
              <span className="font-mono text-indigo-700">{account.companyCustomerCode}</span>
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700">
            {account.accountStatus}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <select
            value={transactionType}
            onChange={(e) =>
              setTransactionType(e.target.value as 'ALL' | LedgerTransactionType)
            }
            aria-label="Filter transaction type"
            className="h-9 rounded-xl border border-slate-300 bg-white px-3 text-xs"
          >
            <option value="ALL">All Types</option>
            <option value="OPENING_BALANCE">Opening Balance</option>
            <option value="INVOICE">Invoice</option>
            <option value="PAYMENT">Payment</option>
            <option value="DEBIT_ADJUSTMENT">Debit Adjustment</option>
            <option value="CREDIT_ADJUSTMENT">Credit Adjustment</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="Statement from date"
            className="h-9 rounded-xl border border-slate-300 px-3 text-xs"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="Statement to date"
            className="h-9 rounded-xl border border-slate-300 px-3 text-xs"
          />
        </div>
      </div>

      <div className="print:hidden">
        <LedgerSummaryCards summary={summary} showAccountCount={false} />
      </div>

      {showStatement && statement && <CustomerStatement statement={statement} />}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white print:hidden">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 text-right">Debit</th>
              <th className="px-4 py-3 text-right">Credit</th>
              <th className="px-4 py-3 text-right">Running Balance</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3">{entry.transactionDate}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-slate-900">
                  {entry.referenceNumber}
                </td>
                <td className="whitespace-nowrap px-4 py-3">{entry.transactionType}</td>
                <td className="px-4 py-3 text-slate-600">{entry.description}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                  {entry.debit > 0 ? formatLedgerCurrency(entry.debit, account.currency) : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-emerald-700">
                  {entry.credit > 0 ? formatLedgerCurrency(entry.credit, account.currency) : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">
                  {formatBalanceWithSide(entry.runningBalance, account.currency)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {entry.sourceType === 'INVOICE' ? (
                    <Link
                      to={`/dashboard/invoices/${entry.sourceId}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      View Invoice
                    </Link>
                  ) : entry.sourceType === 'PAYMENT' ? (
                    <Link
                      to={`/dashboard/payments/${entry.sourceId}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      View Payment
                    </Link>
                  ) : (
                    <span className="text-[11px] text-slate-400">Ledger Entry</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="print:hidden">
        <LedgerAdjustmentForm
          companyId={account.companyId}
          companyName={account.companyName}
          customerId={account.customerId}
          customerName={account.customerName}
          customerCompanyAccountId={account.customerCompanyAccountId}
          companyCustomerCode={account.companyCustomerCode}
          accountStatus={account.accountStatus}
          isSubmitting={adjustmentMutation.isPending}
          serverError={adjustmentError}
          onSubmit={handleAdjustmentSubmit}
        />
      </div>
    </div>
  );
}
