import {
  getCompanyAccountStatusBadge,
  getGlobalStatusBadge,
} from '@/features/customers/utils/customer.utils';
import type {
  CompanyAccountStatus,
  GlobalCustomerStatus,
} from '@/features/customers/types/customer.types';

export function CustomerStatusBadge({ status }: { status: GlobalCustomerStatus }) {
  const meta = getGlobalStatusBadge(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function CompanyAccountStatusBadge({ status }: { status: CompanyAccountStatus }) {
  const meta = getCompanyAccountStatusBadge(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}