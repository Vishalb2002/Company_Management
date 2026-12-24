import type {
  PermissionKey,
  StaffAccountStatus,
  StaffRole,
} from '@/features/users/types/permission.types';

export interface CompanyAccessSummary {
  companyId: string;
  companyName: string;
  companyCode?: string;
  isActive: boolean;
}

export interface StaffActivityItem {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface StaffUser extends Record<string, unknown> {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  designation?: string;
  role: StaffRole;
  status: StaffAccountStatus;
  hasAllCompaniesAccess: boolean;
  assignedCompanyIds: string[];
  permissions: PermissionKey[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  invitedAt?: string;
  recentActivity?: StaffActivityItem[];
}

export interface StaffFilterParams {
  search?: string;
  role?: StaffRole | 'ALL';
  status?: StaffAccountStatus | 'ALL';
  companyId?: string | 'ALL';
}

export interface CreateStaffPayload {
  fullName: string;
  email: string;
  mobile: string;
  designation?: string;
  role: StaffRole;
  status: StaffAccountStatus;
  hasAllCompaniesAccess: boolean;
  assignedCompanyIds: string[];
  permissions?: PermissionKey[];
}

export interface UpdateStaffPayload {
  fullName: string;
  mobile: string;
  designation?: string;
  role: StaffRole;
  status: StaffAccountStatus;
  hasAllCompaniesAccess: boolean;
  assignedCompanyIds: string[];
  permissions?: PermissionKey[];
}

export interface UserServiceContract {
  getUsers(filters?: StaffFilterParams): Promise<StaffUser[]>;
  getUserById(userId: string): Promise<StaffUser>;
  createUser(payload: CreateStaffPayload): Promise<StaffUser>;
  updateUser(userId: string, payload: UpdateStaffPayload): Promise<StaffUser>;
  updateUserRole(userId: string, role: StaffRole, actorId?: string): Promise<StaffUser>;
  updateUserPermissions(
    userId: string,
    permissions: PermissionKey[],
    actorId?: string
  ): Promise<StaffUser>;
  updateUserCompanyAccess(
    userId: string,
    companyIds: string[],
    hasAllCompaniesAccess?: boolean,
    actorId?: string
  ): Promise<StaffUser>;
  updateUserStatus(
    userId: string,
    status: StaffAccountStatus,
    actorId?: string
  ): Promise<StaffUser>;
}
