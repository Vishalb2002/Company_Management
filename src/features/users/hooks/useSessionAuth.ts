import { useMemo } from 'react';
import type { PermissionSubject } from '@/features/users/types/permission.types';

interface SessionAuthState {
  currentUser: PermissionSubject | null;
  isAuthenticated: boolean;
}

// Replace 'ca_auth_user' with whatever non-secret user/session key your auth module already writes,
// or swap the body to call your existing AuthContext hook once located.
const SESSION_USER_KEY = 'ca_auth_user';

export function useSessionAuth(): SessionAuthState {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return { currentUser: null, isAuthenticated: false };
    }

    try {
      const raw = window.localStorage.getItem(SESSION_USER_KEY);
      if (!raw) {
        return { currentUser: null, isAuthenticated: false };
      }

      const parsed = JSON.parse(raw) as Partial<PermissionSubject> & { id?: string };
      if (!parsed?.id) {
        return { currentUser: null, isAuthenticated: false };
      }

      const currentUser: PermissionSubject = {
        id: parsed.id,
        role: parsed.role ?? 'VIEWER',
        status: parsed.status ?? 'ACTIVE',
        hasAllCompaniesAccess: Boolean(parsed.hasAllCompaniesAccess),
        assignedCompanyIds: Array.isArray(parsed.assignedCompanyIds) ? parsed.assignedCompanyIds : [],
        permissions: Array.isArray(parsed.permissions) ? parsed.permissions : [],
      };

      return { currentUser, isAuthenticated: true };
    } catch {
      return { currentUser: null, isAuthenticated: false };
    }
  }, []);
}
