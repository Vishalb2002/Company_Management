// src/features/customers/components/CustomerForm.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton';
import { AuthErrorMessage } from '@/features/auth/components/AuthErrorMessage';
import { normalizeApiError } from '@/lib/api-error';
import {
  createCustomerFormSchema,
  customerBaseProfileSchema,
  type CreateCustomerFormValues,
  type EditCustomerFormValues,
} from '@/features/customers/schemas/customer.schema';
import { CustomerBasicInformation } from '@/features/customers/components/CustomerBasicInformation';
import { CustomerAddressForm } from '@/features/customers/components/CustomerAddressForm';
import { CustomerCompanyAssignment } from '@/features/customers/components/CustomerCompanyAssignment';
import type { CompanyRecord } from '@/features/companies/types/company.types';
import type {
  CreateCustomerPayload,
  GlobalCustomer,
  InitialCompanyAssignmentInput,
  UpdateCustomerPayload,
} from '@/features/customers/types/customer.types';

interface CreateCustomerFormProps {
  mode: 'create';
  companies: CompanyRecord[];
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitCreate: (payload: CreateCustomerPayload) => Promise<void> | void;
  onCancel: () => void;
}

interface EditCustomerFormProps {
  mode: 'edit';
  initialCustomer: GlobalCustomer;
  isSubmitting: boolean;
  serverError: unknown;
  onSubmitEdit: (payload: UpdateCustomerPayload) => Promise<void> | void;
  onCancel: () => void;
}

export type CustomerFormProps = CreateCustomerFormProps | EditCustomerFormProps;

const DEFAULT_ADDRESS = {
  addressLine1: '',
  addressLine2: '',
  city: '',
  district: '',
  state: 'Punjab',
  pinCode: '',
  country: 'India',
};

const DEFAULT_CREATE_VALUES: CreateCustomerFormValues = {
  fullName: '',
  mobile: '',
  alternateMobile: '',
  email: '',
  customerType: 'BUSINESS',
  globalStatus: 'ACTIVE',
  notes: '',
  billingAddress: { ...DEFAULT_ADDRESS },
  shippingSameAsBilling: true,
  shippingAddress: { ...DEFAULT_ADDRESS },
  companyAssignments: [],
};

function toEditValues(customer: GlobalCustomer): EditCustomerFormValues {
  return {
    fullName: customer.fullName,
    mobile: customer.mobile,
    alternateMobile: customer.alternateMobile ?? '',
    email: customer.email ?? '',
    customerType: customer.customerType,
    globalStatus: customer.globalStatus,
    notes: customer.notes ?? '',
    billingAddress: { ...customer.billingAddress },
    shippingSameAsBilling: customer.shippingSameAsBilling,
    shippingAddress: { ...customer.shippingAddress },
  };
}

export function CustomerForm(props: CustomerFormProps) {
  if (props.mode === 'create') {
    return <CreateCustomerFormInner {...props} />;
  }
  return <EditCustomerFormInner {...props} />;
}

function CreateCustomerFormInner({
  companies,
  isSubmitting,
  serverError,
  onSubmitCreate,
  onCancel,
}: CreateCustomerFormProps) {
  const [assignments, setAssignments] = useState<InitialCompanyAssignmentInput[]>([]);
  const [assignmentError, setAssignmentError] = useState<string | undefined>(undefined);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateCustomerFormValues>({
    resolver: zodResolver(createCustomerFormSchema),
    defaultValues: DEFAULT_CREATE_VALUES,
  });

  const handleAssignmentsChange = (next: InitialCompanyAssignmentInput[]) => {
    setAssignments(next);
    setValue('companyAssignments', next, { shouldValidate: true });
    if (next.length > 0) {
      setAssignmentError(undefined);
    }
  };

  const onValid = handleSubmit(async (values) => {
    if (assignments.length === 0) {
      setAssignmentError('Assign at least one active company before creating the customer.');
      return;
    }
    setAssignmentError(undefined);
    await onSubmitCreate({
        ...values,
        companyAssignments: assignments,
        fullName: '',
        mobile: '',
        customerType: 'INDIVIDUAL',
        billingAddress: undefined,
        shippingAddress: undefined,
        shippingSameAsBilling: false,
        globalStatus: 'ACTIVE'
    });
  });

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      <CustomerBasicInformation
        register={register as never}
        errors={errors as never}
      />
      <CustomerAddressForm
        register={register as never}
        errors={errors as never}
        watch={watch as never}
        setValue={setValue as never}
      />
      <CustomerCompanyAssignment
        companies={companies}
        assignments={assignments}
        onChangeAssignments={handleAssignmentsChange}
        errorMessage={
          assignmentError ??
          (errors.companyAssignments?.message as string | undefined)
        }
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
            loadingText="Creating customer..."
          >
            Create Customer
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}


function EditCustomerFormInner({
  initialCustomer,
  isSubmitting,
  serverError,
  onSubmitEdit,
  onCancel,
}: EditCustomerFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditCustomerFormValues>({
    resolver: zodResolver(customerBaseProfileSchema),
    defaultValues: toEditValues(initialCustomer),
  });

  const onValid = handleSubmit(async (values) => {
    await onSubmitEdit(values);
  });

  return (
    <form onSubmit={onValid} noValidate className="space-y-8">
      <AuthErrorMessage message={serverError ? normalizeApiError(serverError).message : null} />

      <CustomerBasicInformation
        register={register}
        errors={errors}
        globalCodeDisplay={initialCustomer.customerCode}
      />
      <CustomerAddressForm
        register={register}
        errors={errors}
        watch={watch}
        setValue={setValue}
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
            loadingText="Saving changes..."
          >
            Save Customer
          </AuthSubmitButton>
        </div>
      </div>
    </form>
  );
}