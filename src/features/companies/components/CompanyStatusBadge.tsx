// src/features/companies/components/CompanyStatusBadge.tsx
import { getCompanyLifecycleMeta } from '@/features/companies/utils/company.utils';
import type { CompanyStatus } from '@/features/companies/types/company.types';

export function CompanyStatusBadge({ status }: { status: CompanyStatus }) {
  const meta = getCompanyLifecycleMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}