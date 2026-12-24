import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import type { EditCustomerFormValues } from '@/features/customers/schemas/customer.schema';

interface CustomerBasicInformationProps {
  register: UseFormRegister<EditCustomerFormValues>;
  errors: FieldErrors<EditCustomerFormValues>;
  globalCodeDisplay?: string;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CustomerBasicInformation({
  register,
  errors,
  globalCodeDisplay,
}: CustomerBasicInformationProps) {
  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">A. Personal Information</h3>
        <p className="text-xs text-slate-500">
          Global customer identity, contact details, and profile classification
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {globalCodeDisplay && (
          <FormField
            id="cust-global-code"
            label="Global Customer ID"
            hint="Permanent · Read-only"
          >
            <input
              id="cust-global-code"
              type="text"
              value={globalCodeDisplay}
              readOnly
              disabled
              className="h-10.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 font-mono text-sm font-semibold text-slate-600"
            />
          </FormField>
        )}

        <FormField
          id="cust-fullname"
          label="Full Name"
          error={errors.fullName?.message}
          required
        >
          <input
            id="cust-fullname"
            type="text"
            placeholder="Full name or business contact name"
            {...register('fullName')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cust-mobile"
          label="Mobile Number"
          error={errors.mobile?.message}
          required
        >
          <input
            id="cust-mobile"
            type="tel"
            placeholder="+919876543210"
            {...register('mobile')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cust-alt-mobile"
          label="Alternate Mobile Number"
          error={errors.alternateMobile?.message}
        >
          <input
            id="cust-alt-mobile"
            type="tel"
            placeholder="Optional secondary mobile"
            {...register('alternateMobile')}
            className={inputClass}
          />
        </FormField>

        <FormField id="cust-email" label="Email Address" error={errors.email?.message}>
          <input
            id="cust-email"
            type="email"
            placeholder="customer@example.com"
            {...register('email')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cust-type"
          label="Customer Type"
          error={errors.customerType?.message}
          required
        >
          <select id="cust-type" {...register('customerType')} className={inputClass}>
            <option value="INDIVIDUAL">Individual</option>
            <option value="BUSINESS">Business</option>
          </select>
        </FormField>

        <FormField
          id="cust-global-status"
          label="Customer Status"
          error={errors.globalStatus?.message}
          required
        >
          <select id="cust-global-status" {...register('globalStatus')} className={inputClass}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </FormField>
      </div>

      <FormField
        id="cust-notes"
        label="Notes"
        hint="Optional"
        error={errors.notes?.message}
      >
        <textarea
          id="cust-notes"
          rows={3}
          placeholder="General profile notes for this customer..."
          {...register('notes')}
          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </FormField>
    </div>
  );
}