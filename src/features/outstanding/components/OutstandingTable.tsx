import { Link } from 'react-router-dom';
import { OUTSTANDING_ROUTES } from '@/features/outstanding/constants/outstanding.constants';
import type {
  CompanyOutstandingRow,
  CustomerOutstandingRow,
  OutstandingInvoiceItem,
} from '@/features/outstanding/types/outstanding.types';
import { formatMoney, getAgeingBucketLabel } from '@/features/outstanding/utils/outstanding.utils';

export function CompanyOutstandingTable({ rows }: { rows: ReadonlyArray<CompanyOutstandingRow> }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
        No company-wise outstanding records found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3 text-right">Total Invoiced</th>
            <th className="px-4 py-3 text-right">Total Received</th>
            <th className="px-4 py-3 text-right">Outstanding</th>
            <th className="px-4 py-3 text-right">Overdue</th>
            <th className="px-4 py-3 text-right">Customers with Dues</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.companyId} className="hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                {row.companyName}
                {row.companyStatus === 'INACTIVE' && (
                  <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    Inactive
                  </span>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatMoney(row.totalInvoiced, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-emerald-700">
                {formatMoney(row.totalReceived, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">
                {formatMoney(row.outstandingAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-rose-700">
                {formatMoney(row.overdueAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {row.customersWithDuesCount}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link
                  to={OUTSTANDING_ROUTES.companyDetails(row.companyId)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  View Company Dues
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CustomerOutstandingTable({
  rows,
}: {
  rows: ReadonlyArray<CustomerOutstandingRow>;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
        No customers with outstanding balances match the filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Global ID</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Company Customer ID</th>
            <th className="px-4 py-3 text-right">Outstanding Invoices</th>
            <th className="px-4 py-3 text-right">Total Outstanding</th>
            <th className="px-4 py-3 text-right">Overdue Amount</th>
            <th className="px-4 py-3">Oldest Due Date</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.customerCompanyAccountId} className="hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                {row.customerName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-600">
                {row.globalCustomerCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                {row.companyName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-indigo-700">
                {row.companyCustomerCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {row.outstandingInvoicesCount}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">
                {formatMoney(row.totalOutstanding, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-rose-700">
                {formatMoney(row.overdueAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3">{row.oldestDueDate}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link
                  to={OUTSTANDING_ROUTES.customerDetails(row.customerCompanyAccountId)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  View Dues
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OutstandingInvoicesTable({
  rows,
}: {
  rows: ReadonlyArray<OutstandingInvoiceItem>;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
        No outstanding invoices match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Invoice #</th>
            <th className="px-4 py-3">Invoice Date</th>
            <th className="px-4 py-3">Due Date</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Customer ID</th>
            <th className="px-4 py-3 text-right">Invoice Amt</th>
            <th className="px-4 py-3 text-right">Paid</th>
            <th className="px-4 py-3 text-right">Outstanding</th>
            <th className="px-4 py-3">Ageing</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.invoiceId} className="hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-slate-900">
                {row.invoiceNumber}
              </td>
              <td className="whitespace-nowrap px-4 py-3">{row.invoiceDate}</td>
              <td className="whitespace-nowrap px-4 py-3">{row.dueDate}</td>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                {row.companyName}
              </td>
              <td className="whitespace-nowrap px-4 py-3">{row.customerName}</td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-500">
                {row.globalCustomerCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatMoney(row.invoiceAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-emerald-700">
                {formatMoney(row.paidAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">
                {formatMoney(row.outstandingAmount, row.currency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                {getAgeingBucketLabel(row.ageingBucket)}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    row.status === 'OVERDUE'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : row.status === 'PARTIALLY_PAID'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-slate-200 bg-slate-100 text-slate-700'
                  }`}
                >
                  {row.status}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link
                  to={`/dashboard/invoices/${row.invoiceId}`}
                  className="font-medium text-indigo-600 hover:underline"
                >
                  View Invoice
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
