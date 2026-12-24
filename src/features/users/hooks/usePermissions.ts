// usePermissions.ts
import { useCallback, useMemo } from 'react';
import type { PermissionKey, PermissionSubject } from '@/features/users/types/permission.types';
import {
  canAuthenticateToDashboard,
  hasAnyPermission,
  hasCompanyAccess,
  hasPermission,
} from '@/features/users/utils/permission.utils';

export function usePermissions(currentUser: PermissionSubject | null | undefined) {
  const can = useCallback(
    (permission: PermissionKey) => hasPermission(currentUser, permission),
    [currentUser]
  );

  const canAny = useCallback(
    (permissions: ReadonlyArray<PermissionKey>) => hasAnyPermission(currentUser, permissions),
    [currentUser]
  );

  const canAccessCompany = useCallback(
    (companyId: string) => hasCompanyAccess(currentUser, companyId),
    [currentUser]
  );

  const isActiveSession = useMemo(
    () => (currentUser ? canAuthenticateToDashboard(currentUser.status) : false),
    [currentUser]
  );

  return { can, canAny, canAccessCompany, isActiveSession };
}
