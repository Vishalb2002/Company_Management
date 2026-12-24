import { PaymentStatusBadge } from '@/features/payments/components/PaymentStatusBadge';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { PaymentRecord } from '@/features/payments/types/payment.types';

export interface ReceiptCompanyInfo {
  companyName: string;
  companyCode: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  gstin?: string;
  logoUrl?: string;
}

export interface ReceiptCustomerInfo {
  fullName: string;
  customerCode: string;
  companyCustomerCode: string;
  phone?: string;
  email?: string;
  address?: string;
}

interface PaymentReceiptProps {
  payment: PaymentRecord;
  company?: ReceiptCompanyInfo;
  customer?: ReceiptCustomerInfo;
  remainingInvoiceBalance?: number;
  amountInWords?: string;
}

const METHOD_DISPLAY: Record<PaymentRecord['method'], string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank Transfer',
  UPI: 'UPI (Manually Recorded)',
  QR_SIMULATED: 'QR Payment (Simulated Prototype)',
  CHEQUE: 'Cheque',
  OTHER: 'Other',
};

export function PaymentReceipt({
  payment,
  company,
  customer,
  remainingInvoiceBalance,
  amountInWords,
}: PaymentReceiptProps) {
  const companyName = company?.companyName ?? payment.companyName;
  const companyCode = company?.companyCode ?? payment.companyCode;
  const customerName = customer?.fullName ?? payment.customerName;
  const companyCustomerCode = customer?.companyCustomerCode ?? payment.companyCustomerCode;
  const customerCode = customer?.customerCode ?? payment.customerCode;

  return (
    <article
      aria-label={`Payment receipt ${payment.receiptNumber}`}
      className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-left text-slate-900 shadow-xs print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none"
    >
      {/* Header: Company Identity & Receipt Metadata */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-start gap-3.5">
          {company?.logoUrl && (
            <img
              src={company.logoUrl}
              alt={`${companyName} logo`}
              className="h-12 w-12 rounded-xl border border-slate-200 object-contain p-1"
            />
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
              Payment Receipt
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">{companyName}</h1>
            <p className="font-mono text-[11px] text-slate-500">{companyCode}</p>
            {company?.address && (
              <p className="mt-1 max-w-md text-xs text-slate-600">{company.address}</p>
            )}
            {(company?.contactPhone || company?.contactEmail) && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                {[company.contactPhone, company.contactEmail].filter(Boolean).join(' · ')}
              </p>
            )}
            {company?.gstin && (
              <p className="mt-1 font-mono text-[11px] font-medium text-slate-700">
                GSTIN: {company.gstin}
              </p>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="font-mono text-sm font-bold text-slate-900">
            Receipt #{payment.receiptNumber}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Payment Date: {payment.paymentDate}</div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500">
            Ref: {payment.paymentReference}
          </div>
          <div className="mt-2">
            <PaymentStatusBadge status={payment.status} />
          </div>
        </div>
      </header>

      {/* Customer & Invoice Summary */}
      <section className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-2">
        <div>
          <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Received From (Customer)
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-900">{customerName}</p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
            Account ID: {companyCustomerCode} · Global ID: {customerCode}
          </p>
          {customer?.address && <p className="mt-1 text-slate-600">{customer.address}</p>}
          {(customer?.phone || customer?.email) && (
            <p className="mt-0.5 text-[11px] text-slate-500">
              {[customer.phone, customer.email].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        <div>
          <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Payment &amp; Invoice Details
          </h2>
          <dl className="mt-1 space-y-1">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Related Invoice:</dt>
              <dd className="font-mono font-semibold text-slate-900">{payment.invoiceNumber}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Payment Method:</dt>
              <dd className="font-medium text-slate-800">{METHOD_DISPLAY[payment.method]}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Received By:</dt>
              <dd className="font-medium text-slate-800">{payment.receivedBy}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Instrument Specific Details (if present) */}
      {(payment.methodDetails.bankName ||
        payment.methodDetails.transactionReference ||
        payment.methodDetails.upiTransactionId ||
        payment.methodDetails.chequeNumber ||
        payment.methodDetails.simulatedReference ||
        payment.methodDetails.otherDescription) && (
        <section className="mt-4 rounded-xl border border-slate-200 p-4 text-xs">
          <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Instrument Reference
          </h2>
          <div className="mt-2 grid gap-2 text-slate-700 sm:grid-cols-2">
            {payment.methodDetails.bankName && (
              <div>
                Bank: <span className="font-medium">{payment.methodDetails.bankName}</span>
              </div>
            )}
            {payment.methodDetails.transactionReference && (
              <div>
                Bank Ref:{' '}
                <span className="font-mono font-medium">
                  {payment.methodDetails.transactionReference}
                </span>
              </div>
            )}
            {payment.methodDetails.upiTransactionId && (
              <div>
                UPI Txn ID:{' '}
                <span className="font-mono font-medium">
                  {payment.methodDetails.upiTransactionId}
                </span>
              </div>
            )}
            {payment.methodDetails.payerUpiId && (
              <div>
                Payer UPI:{' '}
                <span className="font-mono font-medium">{payment.methodDetails.payerUpiId}</span>
              </div>
            )}
            {payment.methodDetails.chequeNumber && (
              <div>
                Cheque No:{' '}
                <span className="font-mono font-medium">{payment.methodDetails.chequeNumber}</span>
                {payment.methodDetails.chequeBankName
                  ? ` (${payment.methodDetails.chequeBankName})`
                  : ''}
              </div>
            )}
            {payment.methodDetails.expectedClearanceDate && (
              <div>
                Expected Clearance:{' '}
                <span className="font-medium">{payment.methodDetails.expectedClearanceDate}</span>
              </div>
            )}
            {payment.methodDetails.simulatedReference && (
              <div>
                Simulated Ref:{' '}
                <span className="font-mono font-medium">
                  {payment.methodDetails.simulatedReference}
                </span>
              </div>
            )}
            {payment.methodDetails.otherDescription && (
              <div>
                Description:{' '}
                <span className="font-medium">{payment.methodDetails.otherDescription}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Amount Box */}
      <section className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Amount Received
          </span>
          <span className="text-2xl font-bold text-slate-900">
            {formatCurrency(payment.amount, payment.currency)}
          </span>
        </div>

        {amountInWords && (
          <p className="mt-2 border-t border-indigo-100 pt-2 text-xs text-slate-700">
            <span className="font-semibold">Amount in Words:</span> {amountInWords}
          </p>
        )}

        {typeof remainingInvoiceBalance === 'number' && (
          <p className="mt-1.5 text-xs text-slate-700">
            <span className="font-semibold">Remaining Invoice Balance:</span>{' '}
            <span className="font-bold text-slate-900">
              {formatCurrency(remainingInvoiceBalance, payment.currency)}
            </span>
          </p>
        )}
      </section>

      {/* Notes & Authorized Signature */}
      <footer className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-slate-200 pt-6 text-xs">
        <div className="max-w-md space-y-1 text-slate-600">
          <p>
            Received By: <strong className="text-slate-900">{payment.receivedBy}</strong>
          </p>
          {payment.notes && <p className="text-[11px] text-slate-500">Notes: {payment.notes}</p>}
          {payment.status === 'PENDING' && payment.method === 'CHEQUE' && (
            <p className="text-[11px] font-medium text-amber-800">
              Note: Cheque payment is currently pending bank clearance.
            </p>
          )}
          {payment.verificationLabel === 'SIMULATED_PROTOTYPE' && (
            <p className="text-[11px] text-slate-400">
              Prototype record: simulated/manual entry without external gateway verification.
            </p>
          )}
        </div>

        <div className="text-right">
          <div className="h-10 w-44 border-b border-slate-400" />
          <p className="mt-1.5 text-[11px] font-medium text-slate-600">Authorized Signature</p>
          <p className="text-[10px] text-slate-400">For {companyName}</p>
        </div>
      </footer>
    </article>
  );
}