// src/features/companies/components/CompanyBasicInformation.tsx
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import { BUSINESS_TYPES } from '@/features/companies/constants/company.constants';
import type { EditCompanyFormValues } from '@/features/companies/schemas/company.schema';

interface BasicInfoFieldsShape {
  companyName: string;
  companyCode?: string;
  legalBusinessName: string;
  businessType: string;
  businessDescription?: string;
  logoUrl?: string;
}

interface CompanyBasicInformationProps<T extends BasicInfoFieldsShape> {
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  lockedCodeValue?: string;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CompanyBasicInformation<T extends BasicInfoFieldsShape>({
  register,
  errors,
  lockedCodeValue,
}: CompanyBasicInformationProps<T>) {
  const fieldErrors = errors as FieldErrors<EditCompanyFormValues & { companyCode?: { message?: string } }>;

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">A. Basic Information</h3>
        <p className="text-xs text-slate-500">
          Entity identity, unique code, and business classification
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="cmp-name"
          label="Company Name"
          error={fieldErrors.companyName?.message}
          required
        >
          <input
            id="cmp-name"
            type="text"
            placeholder="e.g., Apex Industrial Supplies"
            {...register('companyName' as never)}
            className={inputClass}
          />
        </FormField>

        {lockedCodeValue ? (
          <FormField
            id="cmp-code-readonly"
            label="Company Code"
            hint="Immutable after creation"
          >
            <input
              id="cmp-code-readonly"
              type="text"
              value={lockedCodeValue}
              readOnly
              disabled
              className="h-10.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 font-mono text-sm font-semibold text-slate-600"
            />
          </FormField>
        ) : (
          <FormField
            id="cmp-code"
            label="Company Code"
            hint="Unique · Immutable"
            error={fieldErrors.companyCode?.message}
            required
          >
            <input
              id="cmp-code"
              type="text"
              placeholder="e.g., CMP-APX01"
              {...register('companyCode' as never)}
              className={`${inputClass} font-mono uppercase`}
            />
          </FormField>
        )}

        <FormField
          id="cmp-legal-name"
          label="Legal Business Name"
          error={fieldErrors.legalBusinessName?.message}
          required
        >
          <input
            id="cmp-legal-name"
            type="text"
            placeholder="Registered legal entity name"
            {...register('legalBusinessName' as never)}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-business-type"
          label="Business Type"
          error={fieldErrors.businessType?.message}
          required
        >
          <select
            id="cmp-business-type"
            {...register('businessType' as never)}
            className={inputClass}
          >
            <option value="">Select business type</option>
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="cmp-logo-url"
          label="Company Logo URL"
          hint="Optional"
          error={fieldErrors.logoUrl?.message}
        >
          <input
            id="cmp-logo-url"
            type="url"
            placeholder="https://example.com/logo.png"
            {...register('logoUrl' as never)}
            className={inputClass}
          />
        </FormField>
      </div>

      <FormField
        id="cmp-description"
        label="Business Description"
        hint="Optional"
        error={fieldErrors.businessDescription?.message}
      >
        <textarea
          id="cmp-description"
          rows={3}
          placeholder="Brief overview of this company's operations..."
          {...register('businessDescription' as never)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </FormField>
    </div>
  );
}