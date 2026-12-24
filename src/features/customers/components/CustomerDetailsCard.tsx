// src/features/customers/components/CustomerDetailsCard.tsx
import {
  formatAddressSummary,
  formatCustomerDate,
  formatCustomerType,
} from '@/features/customers/utils/customer.utils';
import { CustomerStatusBadge } from '@/features/customers/components/CustomerStatusBadge';
import type { GlobalCustomer } from '@/features/customers/types/customer.types';

function FieldItem({ label, value, mono = false }: { label: string; value?: string; mono?: boolean }) {
  return (
    <div className="space-y-1 text-left">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd
        className={`text-sm text-slate-900 ${
          mono ? 'font-mono text-xs font-semibold' : 'font-medium'
        }`}
      >
        {value && value.trim().length > 0 ? value : '—'}
      </dd>
    </div>
  );
}

export function CustomerDetailsCard({ customer }: { customer: GlobalCustomer }) {
  return (
    <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="text-left">
          <h2 className="text-base font-semibold text-slate-900">Global Customer Profile</h2>
          <p className="text-xs text-slate-500">
            Shared customer identity across all associated company accounts
          </p>
        </div>
        <CustomerStatusBadge status={customer.globalStatus} />
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FieldItem label="Global Customer ID" value={customer.customerCode} mono />
        <FieldItem label="Full Name" value={customer.fullName} />
        <FieldItem label="Customer Type" value={formatCustomerType(customer.customerType)} />
        <FieldItem label="Mobile Number" value={customer.mobile} />
        <FieldItem label="Alternate Mobile" value={customer.alternateMobile} />
        <FieldItem label="Email Address" value={customer.email} />
        <FieldItem label="Billing Address" value={formatAddressSummary(customer.billingAddress)} />
        <FieldItem
          label={
            customer.shippingSameAsBilling
              ? 'Shipping Address (Same as Billing)'
              : 'Shipping Address'
          }
          value={formatAddressSummary(customer.shippingAddress)}
        />
        <FieldItem label="Created Date" value={formatCustomerDate(customer.createdAt)} />
      </dl>

      {customer.notes && (
        <div className="mt-4 border-t border-slate-100 pt-4 text-left">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Notes
          </dt>
          <dd className="mt-1 text-sm text-slate-700">{customer.notes}</dd>
        </div>
      )}
    </section>
  );
}