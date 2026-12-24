import { apiClient } from '@/lib/axios';
import { USER_ENDPOINTS } from '@/features/users/constants/user.constants';
import type { PermissionKey, StaffAccountStatus, StaffRole } from '@/features/users/types/permission.types';
import type {
  CreateStaffPayload,
  StaffFilterParams,
  StaffUser,
  UpdateStaffPayload,
  UserServiceContract,
} from '@/features/users/types/user.types';

export const realUserService: UserServiceContract = {
  async getUsers(filters?: StaffFilterParams): Promise<StaffUser[]> {
    const { data } = await apiClient.get<StaffUser[]>(USER_ENDPOINTS.users, { params: filters });
    return Array.isArray(data) ? data : [];
  },
  async getUserById(userId: string): Promise<StaffUser> {
    const { data } = await apiClient.get<StaffUser>(USER_ENDPOINTS.userById(userId));
    return data;
  },
  async createUser(payload: CreateStaffPayload): Promise<StaffUser> {
    const { data } = await apiClient.post<StaffUser>(USER_ENDPOINTS.users, payload);
    return data;
  },
  async updateUser(userId: string, payload: UpdateStaffPayload): Promise<StaffUser> {
    const { data } = await apiClient.put<StaffUser>(USER_ENDPOINTS.userById(userId), payload);
    return data;
  },
  async updateUserRole(userId: string, role: StaffRole, actorId?: string): Promise<StaffUser> {
    const { data } = await apiClient.patch<StaffUser>(USER_ENDPOINTS.role(userId), {
      role,
      actorId,
    });
    return data;
  },
  async updateUserPermissions(
    userId: string,
    permissions: PermissionKey[],
    actorId?: string
  ): Promise<StaffUser> {
    const { data } = await apiClient.patch<StaffUser>(USER_ENDPOINTS.permissions(userId), {
      permissions,
      actorId,
    });
    return data;
  },
  async updateUserCompanyAccess(
    userId: string,
    companyIds: string[],
    hasAllCompaniesAccess?: boolean,
    actorId?: string
  ): Promise<StaffUser> {
    const { data } = await apiClient.patch<StaffUser>(USER_ENDPOINTS.companyAccess(userId), {
      assignedCompanyIds: companyIds,
      hasAllCompaniesAccess,
      actorId,
    });
    return data;
  },
  async updateUserStatus(
    userId: string,
    status: StaffAccountStatus,
    actorId?: string
  ): Promise<StaffUser> {
    const { data } = await apiClient.patch<StaffUser>(USER_ENDPOINTS.status(userId), {
      status,
      actorId,
    });
    return data;
  },
};
