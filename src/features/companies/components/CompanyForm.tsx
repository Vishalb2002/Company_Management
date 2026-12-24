// src/features/companies/components/CompanyForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { normalizeApiError } from '@/lib/api-error';
import {
  createCompanyFormSchema,
  editCompanyFormSchema,
  type CompanyFormValues,
  type EditCompanyFormValues,
} from '@/features/companies/schemas/company.schema';
import { CompanyBasicInformation } from '@/features/companies/components/CompanyBasicInformation';
import { CompanyContactInformation } from '@/features/companies/components/CompanyContactInformation';
import { CompanyAddressForm } from '@/features/companies/components/CompanyAddressForm';
import { CompanyGSTSettings } from '@/features/companies/components/CompanyGSTSettings';
import { CompanySettingsForm } from '@/features/companies/components/CompanySettingsForm';
import type {
  CompanyRecord,
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from '@/features/companies/types/company.types';

interface CreateCompanyFormProps {
  mode: 'create';
  existingCodes: string[];
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitCreate: (payload: CreateCompanyPayload) => Promise<void> | void;
  onCancel: () => void;
}

interface EditCompanyFormProps {
  mode: 'edit';
  initialCompany: CompanyRecord;
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitEdit: (payload: UpdateCompanyPayload) => Promise<void> | void;
  onCancel: () => void;
}

export type CompanyFormProps = CreateCompanyFormProps | EditCompanyFormProps;

const DEFAULT_CREATE_VALUES: CompanyFormValues = {
  companyName: '',
  companyCode: '',
  legalBusinessName: '',
  businessType: 'Private Limited Company',
  businessDescription: '',
  logoUrl: '',
  contact: {
    primaryContactPerson: '',
    mobileNumber: '',
    email: '',
    alternateContactNumber: '',
    website: '',
  },
  address: {
    addressLine1: '',
    addressLine2: '',
    city: '',
    district: '',
    state: 'Punjab',
    pinCode: '',
    country: 'India',
  },
  gst: {
    gstRegistered: true,
    gstin: '',
    gstRegistrationType: 'REGULAR',
    stateOfRegistration: 'Punjab',
    defaultGstInvoicePreference: true,
  },
  settings: {
    status: 'ACTIVE',
    financialYearStart: '04-01',
    defaultCurrency: 'INR',
    invoicePrefix: '',
    invoiceNumberingPreference: 'YEARLY_RESET',
  },
};

function mapCompanyToEditValues(company: CompanyRecord): EditCompanyFormValues {
  return {
    companyName: company.companyName,
    legalBusinessName: company.legalBusinessName,
    businessType: company.businessType,
    businessDescription: company.businessDescription ?? '',
    logoUrl: company.logoUrl ?? '',
    contact: {
      primaryContactPerson: company.contact.primaryContactPerson,
      mobileNumber: company.contact.mobileNumber,
      email: company.contact.email,
      alternateContactNumber: company.contact.alternateContactNumber ?? '',
      website: company.contact.website ?? '',
    },
    address: {
      addressLine1: company.address.addressLine1,
      addressLine2: company.address.addressLine2 ?? '',
      city: company.address.city,
      district: company.address.district,
      state: company.address.state,
      pinCode: company.address.pinCode,
      country: company.address.country,
    },
    gst: {
      gstRegistered: company.gst.gstRegistered,
      gstin: company.gst.gstin ?? '',
      gstRegistrationType: company.gst.gstRegistrationType,
      stateOfRegistration: company.gst.stateOfRegistration,
      defaultGstInvoicePreference: company.gst.defaultGstInvoicePreference,
    },
    settings: {
      financialYearStart: company.settings.financialYearStart,
      defaultCurrency: company.settings.defaultCurrency,
      invoicePrefix: company.settings.invoicePrefix ?? '',
      invoiceNumberingPreference: company.settings.invoiceNumberingPreference,
    },
  };
}

export function CompanyForm(props: CompanyFormProps) {
  if (props.mode === 'create') {
    return <CreateCompanyFormInner {...props} />;
  }
  return <EditCompanyFormInner {...props} />;
}

function CreateCompanyFormInner({
  existingCodes,
  isSubmitting,
  serverError,
  onSubmitCreate,
  onCancel,
}: CreateCompanyFormProps) {
  const schema = createCompanyFormSchema(existingCodes);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_CREATE_VALUES,
  });

 const onValid = handleSubmit(async (values) => {
  await onSubmitCreate({
    ...values,
    companyCode: values.companyCode ?? '',
  });
});

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      <CompanyBasicInformation
        register={register as never}
        errors={errors as never}
      />
      <CompanyContactInformation
        register={register as never}
        errors={errors as never}
      />
      <CompanyAddressForm
        register={register as never}
        errors={errors as never}
      />
      <CompanyGSTSettings
        register={register as never}
        errors={errors as never}
        watch={watch as never}
        setValue={setValue as never}
      />
      <CompanySettingsForm
        register={register as never}
        errors={errors as never}
        showInitialStatusField
      />

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <div className="sm:w-52">
          <AuthSubmitButton
            type="submit"
            loading={isSubmitting}
            loadingText="Creating company..."
          >
            Create Company
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}

function EditCompanyFormInner({
  initialCompany,
  isSubmitting,
  serverError,
  onSubmitEdit,
  onCancel,
}: EditCompanyFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditCompanyFormValues>({
    resolver: zodResolver(editCompanyFormSchema),
    defaultValues: mapCompanyToEditValues(initialCompany),
  });

  const onValid = handleSubmit(async (values) => {
    await onSubmitEdit(values);
  });

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      <CompanyBasicInformation
        register={register}
        errors={errors}
        lockedCodeValue={initialCompany.companyCode}
      />
      <CompanyContactInformation register={register} errors={errors} />
      <CompanyAddressForm register={register} errors={errors} />
      <CompanyGSTSettings
        register={register}
        errors={errors}
        watch={watch}
        setValue={setValue}
      />
      <CompanySettingsForm register={register} errors={errors} />

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <div className="sm:w-52">
          <AuthSubmitButton
            type="submit"
            loading={isSubmitting}
            loadingText="Saving changes..."
          >
            Save Changes
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}