import { useMemo } from 'react';
import { buildSimulatedQrPayload } from '@/features/payments/utils/payment.utils';
import { formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type {
  CompanyPaymentConfig,
  PaymentMethod,
  PaymentMethodDetails,
} from '@/features/payments/types/payment.types';

interface PaymentMethodFieldsProps {
  method: PaymentMethod;
  amount: number;
  currency: string;
  companyName: string;
  companyConfig?: CompanyPaymentConfig;
  details: PaymentMethodDetails;
  onChangeDetails: (next: PaymentMethodDetails) => void;
}

export function PaymentMethodFields({
  method,
  amount,
  currency,
  companyName,
  companyConfig,
  details,
  onChangeDetails,
}: PaymentMethodFieldsProps) {
  const updateField = <K extends keyof PaymentMethodDetails>(
    key: K,
    value: PaymentMethodDetails[K]
  ) => {
    onChangeDetails({ ...details, [key]: value });
  };

  const qrPayload = useMemo(() => {
    if (method !== 'QR_SIMULATED') return '';
    return (
      details.qrPayload ||
      buildSimulatedQrPayload({
        config: companyConfig ?? { companyId: '', qrPaymentEnabled: false },
        companyName,
        amount,
        currency,
      })
    );
  }, [method, details.qrPayload, companyConfig, companyName, amount, currency]);

  if (method === 'CASH') {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-600">
        Cash payment will be recorded as a simulated prototype cash receipt once submitted.
      </div>
    );
  }

  if (method === 'BANK_TRANSFER') {
    return (
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Bank Name</label>
          <input
            type="text"
            value={details.bankName ?? ''}
            onChange={(e) => updateField('bankName', e.target.value)}
            placeholder="e.g. HDFC Bank"
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Transaction Ref <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            value={details.transactionReference ?? ''}
            onChange={(e) => updateField('transactionReference', e.target.value)}
            placeholder="NEFT / RTGS / IMPS ref"
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Account Details (Optional)
          </label>
          <input
            type="text"
            value={details.accountSummary ?? companyConfig?.accountNumberMasked ?? ''}
            onChange={(e) => updateField('accountSummary', e.target.value)}
            placeholder="Masked account info"
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
      </div>
    );
  }

  if (method === 'UPI') {
    return (
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <p className="text-[11px] text-amber-800">
          Manually recorded in prototype — no live UPI gateway or independent bank verification.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              UPI Transaction ID <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={details.upiTransactionId ?? ''}
              onChange={(e) => updateField('upiTransactionId', e.target.value)}
              placeholder="e.g. 634512987012"
              className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Payer UPI ID (Optional)
            </label>
            <input
              type="text"
              value={details.payerUpiId ?? ''}
              onChange={(e) => updateField('payerUpiId', e.target.value)}
              placeholder="customer@upi"
              className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
            />
          </div>
        </div>
      </div>
    );
  }

  if (method === 'QR_SIMULATED') {
    return (
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded bg-amber-200/80 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
            SIMULATED QR PAYMENT (PROTOTYPE ONLY)
          </span>
          <span className="text-xs font-semibold text-slate-800">
            {companyName} &middot; {formatCurrency(amount || 0, currency)}
          </span>
        </div>

        <div className="grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
          <div>
            Configured UPI ID:{' '}
            <span className="font-mono font-medium">
              {companyConfig?.upiId || 'Not configured for company'}
            </span>
          </div>
          <div>
            Payee Name:{' '}
            <span className="font-medium">{companyConfig?.payeeName || companyName}</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[10px] font-semibold uppercase text-slate-400">
            Generated Simulated QR Payload
          </span>
          <code className="mt-1 block break-all font-mono text-[11px] text-slate-700">
            {qrPayload}
          </code>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Simulated Payment Reference
          </label>
          <input
            type="text"
            value={details.simulatedReference ?? ''}
            onChange={(e) => updateField('simulatedReference', e.target.value)}
            placeholder="Enter simulated QR confirmation ref"
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
      </div>
    );
  }

  if (method === 'CHEQUE') {
    return (
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Cheque Number <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            value={details.chequeNumber ?? ''}
            onChange={(e) => updateField('chequeNumber', e.target.value)}
            placeholder="6-digit cheque no."
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Bank Name</label>
          <input
            type="text"
            value={details.chequeBankName ?? ''}
            onChange={(e) => updateField('chequeBankName', e.target.value)}
            placeholder="Issuing bank"
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Cheque Date</label>
          <input
            type="date"
            value={details.chequeDate ?? ''}
            onChange={(e) => updateField('chequeDate', e.target.value)}
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Expected Clearance
          </label>
          <input
            type="date"
            value={details.expectedClearanceDate ?? ''}
            onChange={(e) => updateField('expectedClearanceDate', e.target.value)}
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Clearance Status</label>
          <select
            value={details.chequeStatus ?? 'PENDING'}
            onChange={(e) =>
              updateField(
                'chequeStatus',
                e.target.value as NonNullable<PaymentMethodDetails['chequeStatus']>
              )
            }
            className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          >
            <option value="PENDING">Pending (Uncollected)</option>
            <option value="CLEARED">Cleared</option>
            <option value="BOUNCED">Bounced</option>
          </select>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">
          Payment Description
        </label>
        <input
          type="text"
          value={details.otherDescription ?? ''}
          onChange={(e) => updateField('otherDescription', e.target.value)}
          placeholder="Describe settlement instrument"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">Reference Number</label>
        <input
          type="text"
          value={details.otherReference ?? ''}
          onChange={(e) => updateField('otherReference', e.target.value)}
          placeholder="External reference ID"
          className="h-9.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
        />
      </div>
    </div>
  );
}