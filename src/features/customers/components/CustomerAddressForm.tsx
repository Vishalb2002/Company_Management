import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import { INDIAN_STATES } from '@/features/companies/constants/company.constants';
import type { EditCustomerFormValues } from '@/features/customers/schemas/customer.schema';

interface CustomerAddressFormProps {
  register: UseFormRegister<EditCustomerFormValues>;
  errors: FieldErrors<EditCustomerFormValues>;
  watch: UseFormWatch<EditCustomerFormValues>;
  setValue: UseFormSetValue<EditCustomerFormValues>;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CustomerAddressForm({
  register,
  errors,
  watch,
  setValue,
}: CustomerAddressFormProps) {
  const sameAsBilling = watch('shippingSameAsBilling');
  const billingValues = watch('billingAddress');

  const handleSameAsBillingToggle = (checked: boolean) => {
    setValue('shippingSameAsBilling', checked, { shouldDirty: true, shouldValidate: true });
    if (checked && billingValues) {
      setValue('shippingAddress', { ...billingValues }, { shouldDirty: true, shouldValidate: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="border-b border-slate-100 pb-2 text-left">
          <h3 className="text-sm font-semibold text-slate-900">B. Address Information</h3>
          <p className="text-xs text-slate-500">Billing address and dispatch/shipping address</p>
        </div>

        <p className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
          Billing Address
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            id="bill-line1"
            label="Address Line 1"
            error={errors.billingAddress?.addressLine1?.message}
            required
          >
            <input
              id="bill-line1"
              type="text"
              placeholder="Street, plot, or building"
              {...register('billingAddress.addressLine1')}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="bill-line2"
            label="Address Line 2"
            error={errors.billingAddress?.addressLine2?.message}
          >
            <input
              id="bill-line2"
              type="text"
              placeholder="Area, landmark (optional)"
              {...register('billingAddress.addressLine2')}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="bill-city"
            label="City"
            error={errors.billingAddress?.city?.message}
            required
          >
            <input
              id="bill-city"
              type="text"
              placeholder="City"
              {...register('billingAddress.city')}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="bill-district"
            label="District"
            error={errors.billingAddress?.district?.message}
            required
          >
            <input
              id="bill-district"
              type="text"
              placeholder="District"
              {...register('billingAddress.district')}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="bill-state"
            label="State"
            error={errors.billingAddress?.state?.message}
            required
          >
            <select id="bill-state" {...register('billingAddress.state')} className={inputClass}>
              <option value="">Select state</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="bill-pin"
            label="PIN Code"
            error={errors.billingAddress?.pinCode?.message}
            required
          >
            <input
              id="bill-pin"
              type="text"
              inputMode="numeric"
              placeholder="6-digit PIN code"
              {...register('billingAddress.pinCode')}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="bill-country"
            label="Country"
            error={errors.billingAddress?.country?.message}
            required
          >
            <input
              id="bill-country"
              type="text"
              {...register('billingAddress.country')}
              className={inputClass}
            />
          </FormField>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={sameAsBilling}
            onChange={(e) => handleSameAsBillingToggle(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30"
          />
          <span>Shipping address is the same as billing address</span>
        </label>

        {!sameAsBilling && (
          <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
            <FormField
              id="ship-line1"
              label="Shipping Address Line 1"
              error={errors.shippingAddress?.addressLine1?.message}
              required
            >
              <input
                id="ship-line1"
                type="text"
                placeholder="Street, plot, or building"
                {...register('shippingAddress.addressLine1')}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ship-line2"
              label="Shipping Address Line 2"
              error={errors.shippingAddress?.addressLine2?.message}
            >
              <input
                id="ship-line2"
                type="text"
                placeholder="Area, landmark (optional)"
                {...register('shippingAddress.addressLine2')}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ship-city"
              label="Shipping City"
              error={errors.shippingAddress?.city?.message}
              required
            >
              <input
                id="ship-city"
                type="text"
                placeholder="City"
                {...register('shippingAddress.city')}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ship-district"
              label="Shipping District"
              error={errors.shippingAddress?.district?.message}
              required
            >
              <input
                id="ship-district"
                type="text"
                placeholder="District"
                {...register('shippingAddress.district')}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ship-state"
              label="Shipping State"
              error={errors.shippingAddress?.state?.message}
              required
            >
              <select
                id="ship-state"
                {...register('shippingAddress.state')}
                className={inputClass}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="ship-pin"
              label="Shipping PIN Code"
              error={errors.shippingAddress?.pinCode?.message}
              required
            >
              <input
                id="ship-pin"
                type="text"
                inputMode="numeric"
                placeholder="6-digit PIN code"
                {...register('shippingAddress.pinCode')}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ship-country"
              label="Shipping Country"
              error={errors.shippingAddress?.country?.message}
              required
            >
              <input
                id="ship-country"
                type="text"
                {...register('shippingAddress.country')}
                className={inputClass}
              />
            </FormField>
          </div>
        )}
      </div>
    </div>
  );
}