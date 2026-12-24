// src/features/companies/components/CompanyAddressForm.tsx
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import { INDIAN_STATES } from '@/features/companies/constants/company.constants';
import type { EditCompanyFormValues } from '@/features/companies/schemas/company.schema';

interface CompanyAddressFormProps {
  register: UseFormRegister<EditCompanyFormValues>;
  errors: FieldErrors<EditCompanyFormValues>;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CompanyAddressForm({ register, errors }: CompanyAddressFormProps) {
  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">C. Business Address</h3>
        <p className="text-xs text-slate-500">Registered or principal office location</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="cmp-addr-1"
          label="Address Line 1"
          error={errors.address?.addressLine1?.message}
          required
        >
          <input
            id="cmp-addr-1"
            type="text"
            placeholder="Street, building, plot number"
            {...register('address.addressLine1')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-addr-2"
          label="Address Line 2"
          error={errors.address?.addressLine2?.message}
        >
          <input
            id="cmp-addr-2"
            type="text"
            placeholder="Area, landmark (optional)"
            {...register('address.addressLine2')}
            className={inputClass}
          />
        </FormField>

        <FormField id="cmp-city" label="City" error={errors.address?.city?.message} required>
          <input
            id="cmp-city"
            type="text"
            placeholder="City"
            {...register('address.city')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-district"
          label="District"
          error={errors.address?.district?.message}
          required
        >
          <input
            id="cmp-district"
            type="text"
            placeholder="District"
            {...register('address.district')}
            className={inputClass}
          />
        </FormField>

        <FormField id="cmp-state" label="State" error={errors.address?.state?.message} required>
          <select id="cmp-state" {...register('address.state')} className={inputClass}>
            <option value="">Select state</option>
            {INDIAN_STATES.map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="cmp-pin"
          label="PIN Code"
          error={errors.address?.pinCode?.message}
          required
        >
          <input
            id="cmp-pin"
            type="text"
            inputMode="numeric"
            placeholder="6-digit PIN code"
            {...register('address.pinCode')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-country"
          label="Country"
          error={errors.address?.country?.message}
          required
        >
          <input
            id="cmp-country"
            type="text"
            {...register('address.country')}
            className={inputClass}
          />
        </FormField>
      </div>
    </div>
  );
}