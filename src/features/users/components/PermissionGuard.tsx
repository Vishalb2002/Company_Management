import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { PermissionKey, PermissionSubject } from '@/features/users/types/permission.types';
import {
  canAuthenticateToDashboard,
  hasAnyPermission,
  hasCompanyAccess,
  hasPermission,
} from '@/features/users/utils/permission.utils';

interface CanProps {
  user: PermissionSubject | null | undefined;
  permission?: PermissionKey;
  anyOf?: ReadonlyArray<PermissionKey>;
  companyId?: string;
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ user, permission, anyOf, companyId, fallback = null, children }: CanProps) {
  const permOk = permission
    ? hasPermission(user, permission)
    : anyOf
      ? hasAnyPermission(user, anyOf)
      : true;
  const companyOk = companyId ? hasCompanyAccess(user, companyId) : true;

  if (!permOk || !companyOk) return <>{fallback}</>;
  return <>{children}</>;
}

export function PermissionGuard({
  user,
  permission,
  anyOf,
  companyId,
  fallback,
  children,
}: CanProps) {
  return (
    <Can user={user} permission={permission} anyOf={anyOf} companyId={companyId} fallback={fallback}>
      {children}
    </Can>
  );
}

interface ProtectedPermissionRouteProps {
  user: PermissionSubject | null | undefined;
  isAuthenticated: boolean;
  requiredPermission?: PermissionKey;
  anyOf?: ReadonlyArray<PermissionKey>;
  children: ReactNode;
}

export function AccessDeniedView({ reason }: { reason?: string }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-left">
      <h1 className="text-base font-bold text-rose-900">Access Denied</h1>
      <p className="mt-1 text-xs text-rose-700">
        {reason ??
          'You do not have permission to view this module or your account status is restricted.'}
      </p>
    </div>
  );
}

export function ProtectedPermissionRoute({
  user,
  isAuthenticated,
  requiredPermission,
  anyOf,
  children,
}: ProtectedPermissionRouteProps) {
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!canAuthenticateToDashboard(user.status)) {
    return (
      <AccessDeniedView
        reason={
          user.status === 'INVITATION_PENDING'
            ? 'Your account invitation is pending activation.'
            : 'Your account is inactive. Contact the administrator.'
        }
      />
    );
  }

  const allowed = requiredPermission
    ? hasPermission(user, requiredPermission)
    : anyOf
      ? hasAnyPermission(user, anyOf)
      : true;

  if (!allowed) {
    return <AccessDeniedView />;
  }

  return <>{children}</>;
}
