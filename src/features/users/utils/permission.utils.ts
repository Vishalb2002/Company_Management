import { ROLE_DEFAULT_PERMISSIONS } from '@/features/users/constants/permission.constants';
import type {
  PermissionKey,
  PermissionSubject,
  StaffAccountStatus,
  StaffRole,
} from '@/features/users/types/permission.types';

export function canAuthenticateToDashboard(status: StaffAccountStatus): boolean {
  return status === 'ACTIVE';
}

export function hasPermission(
  user: PermissionSubject | null | undefined,
  permission: PermissionKey
): boolean {
  if (!user) return false;
  if (user.status !== 'ACTIVE') return false;
  if (user.role === 'SUPER_ADMIN') return true;
  return user.permissions.includes(permission);
}

export function hasAnyPermission(
  user: PermissionSubject | null | undefined,
  permissions: ReadonlyArray<PermissionKey>
): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

export function hasCompanyAccess(
  user: PermissionSubject | null | undefined,
  companyId: string
): boolean {
  if (!user) return false;
  if (user.status !== 'ACTIVE') return false;
  if (!companyId) return false;
  if (user.role === 'SUPER_ADMIN' || user.hasAllCompaniesAccess) return true;
  return user.assignedCompanyIds.includes(companyId);
}

export function getDefaultPermissionsForRole(role: StaffRole): PermissionKey[] {
  return [...ROLE_DEFAULT_PERMISSIONS[role]];
}

export function canRoleUseAllCompaniesToggle(role: StaffRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

export function validateLastActiveSuperAdminGuard(params: {
  users: ReadonlyArray<PermissionSubject>;
  targetUserId: string;
  nextRole: StaffRole;
  nextStatus: StaffAccountStatus;
}): string | null {
  const { users, targetUserId, nextRole, nextStatus } = params;
  const target = users.find((u) => u.id === targetUserId);
  if (!target || target.role !== 'SUPER_ADMIN' || target.status !== 'ACTIVE') {
    return null;
  }

  const remainingActiveSuperAdmins = users.filter(
    (u) => u.id !== targetUserId && u.role === 'SUPER_ADMIN' && u.status === 'ACTIVE'
  );

  const stillActiveSuperAdmin = nextRole === 'SUPER_ADMIN' && nextStatus === 'ACTIVE';
  if (!stillActiveSuperAdmin && remainingActiveSuperAdmins.length === 0) {
    return 'Cannot deactivate or demote the last active Super Admin account.';
  }
  return null;
}
