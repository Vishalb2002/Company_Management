// UserForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { staffFormSchema, type StaffFormValues } from '@/features/users/schemas/user.schema';
import type { PermissionKey, StaffRole } from '@/features/users/types/permission.types';
import type { CompanyAccessSummary, CreateStaffPayload } from '@/features/users/types/user.types';
import { getDefaultPermissionsForRole } from '@/features/users/utils/permission.utils';
import { RoleSelector } from '@/features/users/components/RoleSelector';
import { CompanyAccessSelector } from '@/features/users/components/CompanyAccessSelector';
import { PermissionMatrix } from '@/features/users/components/PermissionMatrix';

interface UserFormProps {
  companies: ReadonlyArray<CompanyAccessSummary>;
  initialValues?: Partial<StaffFormValues> & { permissions?: PermissionKey[] };
  isEdit?: boolean;
  isSubmitting: boolean;
  serverError?: string | null;
  onSubmit: (payload: CreateStaffPayload) => Promise<void> | void;
}

export function UserForm({
  companies,
  initialValues,
  isEdit = false,
  isSubmitting,
  serverError,
  onSubmit,
}: UserFormProps) {
  const defaultRole: StaffRole = initialValues?.role ?? 'BILLING_STAFF';
  const form = useForm<StaffFormValues>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      fullName: initialValues?.fullName ?? '',
      email: initialValues?.email ?? '',
      mobile: initialValues?.mobile ?? '',
      designation: initialValues?.designation ?? '',
      role: defaultRole,
      status: initialValues?.status ?? 'INVITATION_PENDING',
      hasAllCompaniesAccess:
        defaultRole === 'SUPER_ADMIN'
          ? true
          : (initialValues?.hasAllCompaniesAccess ?? false),
      assignedCompanyIds: initialValues?.assignedCompanyIds ?? [],
    },
  });

  const role = form.watch('role');
  const hasAll = form.watch('hasAllCompaniesAccess');
  const assignedIds = form.watch('assignedCompanyIds');

  const handleRoleChange = (nextRole: StaffRole) => {
    form.setValue('role', nextRole, { shouldValidate: true });
    if (nextRole === 'SUPER_ADMIN') {
      form.setValue('hasAllCompaniesAccess', true);
      form.setValue('assignedCompanyIds', []);
    } else if (nextRole !== 'ADMIN') {
      form.setValue('hasAllCompaniesAccess', false);
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      fullName: values.fullName,
      email: values.email,
      mobile: values.mobile,
      designation: values.designation,
      role: values.role,
      status: values.status,
      hasAllCompaniesAccess: values.role === 'SUPER_ADMIN' ? true : values.hasAllCompaniesAccess,
      assignedCompanyIds: values.assignedCompanyIds,
      permissions: getDefaultPermissionsForRole(values.role),
    });
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {serverError}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
          <input
            {...form.register('fullName')}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.fullName && (
            <p className="mt-1 text-[11px] text-rose-600">{form.formState.errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
          <input
            type="email"
            disabled={isEdit}
            {...form.register('email')}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs disabled:bg-slate-100"
          />
          {form.formState.errors.email && (
            <p className="mt-1 text-[11px] text-rose-600">{form.formState.errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Mobile Number *</label>
          <input
            {...form.register('mobile')}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
          {form.formState.errors.mobile && (
            <p className="mt-1 text-[11px] text-rose-600">{form.formState.errors.mobile.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Account Status</label>
          <select
            {...form.register('status')}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
          >
            <option value="INVITATION_PENDING">Invitation Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Designation (Optional)
          </label>
          <input
            {...form.register('designation')}
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-semibold text-slate-900">Assigned Role</h3>
        <RoleSelector value={role} disabled={isSubmitting} onChange={handleRoleChange} />
      </div>

      <CompanyAccessSelector
        role={role}
        companies={companies}
        hasAllCompaniesAccess={hasAll}
        selectedCompanyIds={assignedIds}
        disabled={isSubmitting}
        onToggleAllCompanies={(v) => form.setValue('hasAllCompaniesAccess', v)}
        onChangeSelectedCompanyIds={(ids) =>
          form.setValue('assignedCompanyIds', ids, { shouldValidate: true })
        }
      />
      {form.formState.errors.assignedCompanyIds && (
        <p className="text-xs text-rose-600">{form.formState.errors.assignedCompanyIds.message}</p>
      )}

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-slate-700">Role Permission Preview</h3>
        <PermissionMatrix selectedPermissions={getDefaultPermissionsForRole(role)} disabled />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Staff Account'}
        </button>
      </div>
    </form>
  );
}
