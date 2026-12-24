// src/features/companies/components/CompanyContactInformation.tsx
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/features/auth/components/FormField';
import type { EditCompanyFormValues } from '@/features/companies/schemas/company.schema';

interface CompanyContactInformationProps {
  register: UseFormRegister<EditCompanyFormValues>;
  errors: FieldErrors<EditCompanyFormValues>;
}

const inputClass =
  'h-10.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function CompanyContactInformation({
  register,
  errors,
}: CompanyContactInformationProps) {
  return (
    <div className="space-y-4">
      <div className="border-b border-slate-100 pb-2 text-left">
        <h3 className="text-sm font-semibold text-slate-900">B. Contact Information</h3>
        <p className="text-xs text-slate-500">Primary contact person and communication channels</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="cmp-contact-person"
          label="Primary Contact Person"
          error={errors.contact?.primaryContactPerson?.message}
          required
        >
          <input
            id="cmp-contact-person"
            type="text"
            placeholder="Full name"
            {...register('contact.primaryContactPerson')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-mobile"
          label="Mobile Number"
          error={errors.contact?.mobileNumber?.message}
          required
        >
          <input
            id="cmp-mobile"
            type="tel"
            placeholder="+919876543210"
            {...register('contact.mobileNumber')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-email"
          label="Email Address"
          error={errors.contact?.email?.message}
          required
        >
          <input
            id="cmp-email"
            type="email"
            placeholder="contact@company.com"
            {...register('contact.email')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-alt-phone"
          label="Alternate Contact Number"
          error={errors.contact?.alternateContactNumber?.message}
        >
          <input
            id="cmp-alt-phone"
            type="tel"
            placeholder="Optional secondary number"
            {...register('contact.alternateContactNumber')}
            className={inputClass}
          />
        </FormField>

        <FormField
          id="cmp-website"
          label="Website"
          hint="Optional"
          error={errors.contact?.website?.message}
        >
          <input
            id="cmp-website"
            type="url"
            placeholder="https://company.com"
            {...register('contact.website')}
            className={inputClass}
          />
        </FormField>
      </div>
    </div>
  );
}