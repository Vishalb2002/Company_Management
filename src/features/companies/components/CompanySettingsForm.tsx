// src/features/companies/components/CompanySettingsForm.tsx
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import {
  CURRENCY_OPTIONS,
  FINANCIAL_YEAR_START_OPTIONS,
  INVOICE_NUMBERING_OPTIONS,
} from '@/features/companies/constants/company.constants';
import type { EditCompanyFormValues } from '@/features/companies/schemas/company.schema';

interface CompanySettingsFormProps {
  register: UseFormRegister<EditCompanyFormValues>;
  errors: FieldErrors<EditCompanyFormValues>;
  showInitialStatusField?: boolean;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CompanySettingsForm({
  register,
  errors,
  showInitialStatusField = false,
}: CompanySettingsFormProps) {
  const fieldErrors = errors as FieldErrors<
    EditCompanyFormValues & { settings?: { status?: { message?: string } } }
  >;

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">E. Company Settings</h3>
        <p className="text-xs text-slate-500">
          Accounting calendar, currency, and invoice numbering preferences
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {showInitialStatusField && (
          <FormField
            id="cmp-status"
            label="Company Status"
            error={fieldErrors.settings?.status?.message}
            required
          >
            <select id="cmp-status" {...register('settings.status' as never)} className={inputClass}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </FormField>
        )}

        <FormField
          id="cmp-fy-start"
          label="Financial Year Start"
          error={errors.settings?.financialYearStart?.message}
          required
        >
          <select
            id="cmp-fy-start"
            {...register('settings.financialYearStart')}
            className={inputClass}
          >
            {FINANCIAL_YEAR_START_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="cmp-currency"
          label="Default Currency"
          error={errors.settings?.defaultCurrency?.message}
          required
        >
          <select
            id="cmp-currency"
            {...register('settings.defaultCurrency')}
            className={inputClass}
          >
            {CURRENCY_OPTIONS.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="cmp-invoice-prefix"
          label="Invoice Prefix"
          hint="Optional"
          error={errors.settings?.invoicePrefix?.message}
        >
          <input
            id="cmp-invoice-prefix"
            type="text"
            maxLength={16}
            placeholder="e.g., APX"
            {...register('settings.invoicePrefix')}
            className={`${inputClass} uppercase`}
          />
        </FormField>

        <FormField
          id="cmp-numbering"
          label="Invoice Numbering Preference"
          error={errors.settings?.invoiceNumberingPreference?.message}
          required
        >
          <select
            id="cmp-numbering"
            {...register('settings.invoiceNumberingPreference')}
            className={inputClass}
          >
            {INVOICE_NUMBERING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>
    </div>
  );
}