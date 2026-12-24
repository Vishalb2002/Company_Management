// src/features/companies/components/CompanyGSTSettings.tsx
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import {
  GST_REGISTRATION_TYPES,
  INDIAN_STATES,
} from '@/features/companies/constants/company.constants';
import type { EditCompanyFormValues } from '@/features/companies/schemas/company.schema';

interface CompanyGSTSettingsProps {
  register: UseFormRegister<EditCompanyFormValues>;
  errors: FieldErrors<EditCompanyFormValues>;
  watch: UseFormWatch<EditCompanyFormValues>;
  setValue: UseFormSetValue<EditCompanyFormValues>;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CompanyGSTSettings({
  register,
  errors,
  watch,
  setValue,
}: CompanyGSTSettingsProps) {
  const gstRegistered = watch('gst.gstRegistered');

  const handleToggleRegistered = (isRegistered: boolean) => {
    setValue('gst.gstRegistered', isRegistered, { shouldDirty: true, shouldValidate: true });
    if (!isRegistered) {
      setValue('gst.gstin', '', { shouldDirty: true, shouldValidate: true });
      setValue('gst.gstRegistrationType', 'UNREGISTERED', { shouldDirty: true });
      setValue('gst.defaultGstInvoicePreference', false, { shouldDirty: true });
    } else if (watch('gst.gstRegistrationType') === 'UNREGISTERED') {
      setValue('gst.gstRegistrationType', 'REGULAR', { shouldDirty: true });
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">D. GST Configuration</h3>
        <p className="text-xs text-slate-500">
          Independent GST registration and billing preference for this company
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="cmp-gst-registered" label="GST Registered" required>
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleToggleRegistered(true)}
              className={`h-10 rounded-xl border text-xs font-semibold transition ${
                gstRegistered
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Yes (GST Registered)
            </button>
            <button
              type="button"
              onClick={() => handleToggleRegistered(false)}
              className={`h-10 rounded-xl border text-xs font-semibold transition ${
                !gstRegistered
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              No (Non-GST)
            </button>
          </div>
        </FormField>

        {gstRegistered && (
          <FormField
            id="cmp-gstin"
            label="GSTIN"
            hint="15 characters"
            error={errors.gst?.gstin?.message}
            required
          >
            <input
              id="cmp-gstin"
              type="text"
              maxLength={15}
              placeholder="e.g., 03AABCA4821K1Z8"
              {...register('gst.gstin')}
              className={`${inputClass} font-mono uppercase`}
            />
          </FormField>
        )}

        <FormField
          id="cmp-gst-type"
          label="GST Registration Type"
          error={errors.gst?.gstRegistrationType?.message}
          required
        >
          <select
            id="cmp-gst-type"
            disabled={!gstRegistered}
            {...register('gst.gstRegistrationType')}
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100`}
          >
            {GST_REGISTRATION_TYPES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="cmp-gst-state"
          label="State of Registration"
          error={errors.gst?.stateOfRegistration?.message}
          required
        >
          <select
            id="cmp-gst-state"
            {...register('gst.stateOfRegistration')}
            className={inputClass}
          >
            <option value="">Select state</option>
            {INDIAN_STATES.map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      {gstRegistered ? (
        <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            {...register('gst.defaultGstInvoicePreference')}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30"
          />
          <span>Set GST-compliant invoice format as default for this company</span>
        </label>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          GSTIN is not required for non-GST companies. This entity remains available for non-GST
          billing workflows.
        </p>
      )}
    </div>
  );
}