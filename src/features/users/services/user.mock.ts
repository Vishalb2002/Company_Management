import { USER_STORAGE_KEY } from '@/features/users/constants/user.constants';
import type { PermissionKey, StaffAccountStatus, StaffRole } from '@/features/users/types/permission.types';
import type {
  CreateStaffPayload,
  StaffFilterParams,
  StaffUser,
  UpdateStaffPayload,
  UserServiceContract,
} from '@/features/users/types/user.types';
import {
  getDefaultPermissionsForRole,
  validateLastActiveSuperAdminGuard,
} from '@/features/users/utils/permission.utils';

const SEED_USERS: StaffUser[] = [
  {
    id: 'usr_super_01',
    fullName: 'Rajesh Verma',
    email: 'rajesh.verma@ca-group.in',
    mobile: '+91 98140 10001',
    designation: 'Managing Partner / Super Admin',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    hasAllCompaniesAccess: true,
    assignedCompanyIds: ['cmp_01', 'cmp_02', 'cmp_03'],
    permissions: getDefaultPermissionsForRole('SUPER_ADMIN'),
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-12-20T14:30:00.000Z',
    lastLoginAt: '2026-12-22T09:10:00.000Z',
    recentActivity: [
      {
        id: 'act_1',
        action: 'RBAC Policy Review',
        detail: 'Verified company access rules across active entities.',
        timestamp: '2026-12-22T09:10:00.000Z',
      },
    ],
  },
  {
    id: 'usr_admin_01',
    fullName: 'Simranjeet Kaur',
    email: 'simran.admin@ca-group.in',
    mobile: '+91 98140 10002',
    designation: 'Operations Admin',
    role: 'ADMIN',
    status: 'ACTIVE',
    hasAllCompaniesAccess: false,
    assignedCompanyIds: ['cmp_01', 'cmp_02'],
    permissions: getDefaultPermissionsForRole('ADMIN'),
    createdAt: '2026-02-15T10:00:00.000Z',
    updatedAt: '2026-11-12T11:00:00.000Z',
    lastLoginAt: '2026-12-21T16:40:00.000Z',
  },
  {
    id: 'usr_acct_01',
    fullName: 'Ananya Mehta',
    email: 'ananya.acct@ca-group.in',
    mobile: '+91 98140 10003',
    designation: 'Senior Accountant',
    role: 'ACCOUNTANT',
    status: 'ACTIVE',
    hasAllCompaniesAccess: false,
    assignedCompanyIds: ['cmp_01'],
    permissions: getDefaultPermissionsForRole('ACCOUNTANT'),
    createdAt: '2026-03-01T08:30:00.000Z',
    updatedAt: '2026-10-05T12:00:00.000Z',
    lastLoginAt: '2026-12-20T10:22:00.000Z',
  },
  {
    id: 'usr_bill_01',
    fullName: 'Vikramjit Gill',
    email: 'vikram.billing@ca-group.in',
    mobile: '+91 98140 10004',
    designation: 'Billing Executive',
    role: 'BILLING_STAFF',
    status: 'ACTIVE',
    hasAllCompaniesAccess: false,
    assignedCompanyIds: ['cmp_02'],
    permissions: getDefaultPermissionsForRole('BILLING_STAFF'),
    createdAt: '2026-04-12T09:15:00.000Z',
    updatedAt: '2026-04-12T09:15:00.000Z',
    lastLoginAt: '2026-12-19T15:05:00.000Z',
  },
  {
    id: 'usr_pay_01',
    fullName: 'Pooja Nair',
    email: 'pooja.payments@ca-group.in',
    mobile: '+91 98140 10005',
    designation: 'Collections Coordinator',
    role: 'PAYMENT_STAFF',
    status: 'INACTIVE',
    hasAllCompaniesAccess: false,
    assignedCompanyIds: ['cmp_01'],
    permissions: getDefaultPermissionsForRole('PAYMENT_STAFF'),
    createdAt: '2026-05-20T11:00:00.000Z',
    updatedAt: '2026-11-30T17:00:00.000Z',
    lastLoginAt: '2026-11-28T13:10:00.000Z',
  },
  {
    id: 'usr_view_01',
    fullName: 'Rohan Malhotra',
    email: 'rohan.viewer@ca-group.in',
    mobile: '+91 98140 10006',
    designation: 'Audit Observer',
    role: 'VIEWER',
    status: 'INVITATION_PENDING',
    hasAllCompaniesAccess: false,
    assignedCompanyIds: ['cmp_03'],
    permissions: getDefaultPermissionsForRole('VIEWER'),
    createdAt: '2026-12-18T09:00:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
    lastLoginAt: null,
    invitedAt: '2026-12-18T09:00:00.000Z',
  },
];

function loadUsers(): StaffUser[] {
  if (typeof window === 'undefined') return [...SEED_USERS];
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(SEED_USERS));
      return [...SEED_USERS];
    }
    const parsed = JSON.parse(raw) as StaffUser[];
    return Array.isArray(parsed) ? parsed : [...SEED_USERS];
  } catch {
    return [...SEED_USERS];
  }
}

function saveUsers(users: StaffUser[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

let usersStore: StaffUser[] = loadUsers();

export const mockUserService: UserServiceContract = {
  async getUsers(filters?: StaffFilterParams): Promise<StaffUser[]> {
    const q = filters?.search?.trim().toLowerCase() ?? '';
    return usersStore.filter((u) => {
      if (filters?.role && filters.role !== 'ALL' && u.role !== filters.role) return false;
      if (filters?.status && filters.status !== 'ALL' && u.status !== filters.status) return false;
      if (filters?.companyId && filters.companyId !== 'ALL') {
        const matchesCompany =
          u.hasAllCompaniesAccess || u.assignedCompanyIds.includes(filters.companyId);
        if (!matchesCompany) return false;
      }
      if (q) {
        const hit =
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobile.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  },

  async getUserById(userId: string): Promise<StaffUser> {
    const found = usersStore.find((u) => u.id === userId);
    if (!found) throw new Error(`Staff user not found: ${userId}`);
    return found;
  },

  async createUser(payload: CreateStaffPayload): Promise<StaffUser> {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const duplicate = usersStore.some((u) => u.email.trim().toLowerCase() === normalizedEmail);
    if (duplicate) {
      throw new Error('A staff account with this email already exists.');
    }

    const effectiveAllCompanies =
      payload.role === 'SUPER_ADMIN'
        ? true
        : payload.role === 'ADMIN'
          ? payload.hasAllCompaniesAccess
          : false;

    if (!effectiveAllCompanies && payload.assignedCompanyIds.length === 0) {
      throw new Error('At least one company must be assigned to company-restricted roles.');
    }

    const now = new Date().toISOString();
    const created: StaffUser = {
      id: `usr_${Date.now().toString(36)}`,
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      mobile: payload.mobile.trim(),
      designation: payload.designation?.trim() || undefined,
      role: payload.role,
      status: payload.status,
      hasAllCompaniesAccess: effectiveAllCompanies,
      assignedCompanyIds: effectiveAllCompanies ? [] : [...new Set(payload.assignedCompanyIds)],
      permissions: payload.permissions
        ? [...new Set(payload.permissions)]
        : getDefaultPermissionsForRole(payload.role),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null,
      invitedAt: payload.status === 'INVITATION_PENDING' ? now : undefined,
      recentActivity: [
        {
          id: `act_${Date.now().toString(36)}`,
          action: 'Account Created',
          detail: `Assigned role ${payload.role} with status ${payload.status}.`,
          timestamp: now,
        },
      ],
    };

    usersStore = [created, ...usersStore];
    saveUsers(usersStore);
    return created;
  },

  async updateUser(userId: string, payload: UpdateStaffPayload): Promise<StaffUser> {
    const idx = usersStore.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error(`Staff user not found: ${userId}`);

    const guardMsg = validateLastActiveSuperAdminGuard({
      users: usersStore,
      targetUserId: userId,
      nextRole: payload.role,
      nextStatus: payload.status,
    });
    if (guardMsg) throw new Error(guardMsg);

    const effectiveAllCompanies =
      payload.role === 'SUPER_ADMIN'
        ? true
        : payload.role === 'ADMIN'
          ? payload.hasAllCompaniesAccess
          : false;

    if (!effectiveAllCompanies && payload.assignedCompanyIds.length === 0) {
      throw new Error('At least one company must be assigned to company-restricted roles.');
    }

    const existing = usersStore[idx];
    const now = new Date().toISOString();
    const updated: StaffUser = {
      ...existing,
      fullName: payload.fullName.trim(),
      mobile: payload.mobile.trim(),
      designation: payload.designation?.trim() || undefined,
      role: payload.role,
      status: payload.status,
      hasAllCompaniesAccess: effectiveAllCompanies,
      assignedCompanyIds: effectiveAllCompanies ? [] : [...new Set(payload.assignedCompanyIds)],
      permissions: payload.permissions
        ? [...new Set(payload.permissions)]
        : getDefaultPermissionsForRole(payload.role),
      updatedAt: now,
      recentActivity: [
        {
          id: `act_${Date.now().toString(36)}`,
          action: 'Profile / Access Updated',
          detail: `Role: ${payload.role}, Status: ${payload.status}.`,
          timestamp: now,
        },
        ...(existing.recentActivity ?? []),
      ].slice(0, 10),
    };

    usersStore = usersStore.map((u, i) => (i === idx ? updated : u));
    saveUsers(usersStore);
    return updated;
  },

  async updateUserRole(userId: string, role: StaffRole, actorId?: string): Promise<StaffUser> {
    const existing = await this.getUserById(userId);
    if (actorId && actorId === userId && existing.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN') {
      throw new Error('You cannot modify your own administrative privileges.');
    }
    return this.updateUser(userId, {
      fullName: existing.fullName,
      mobile: existing.mobile,
      designation: existing.designation,
      role,
      status: existing.status,
      hasAllCompaniesAccess: role === 'SUPER_ADMIN' ? true : existing.hasAllCompaniesAccess,
      assignedCompanyIds: existing.assignedCompanyIds,
      permissions: getDefaultPermissionsForRole(role),
    });
  },

  async updateUserPermissions(
    userId: string,
    permissions: PermissionKey[],
    actorId?: string
  ): Promise<StaffUser> {
    const existing = await this.getUserById(userId);
    if (actorId && actorId === userId && existing.role === 'SUPER_ADMIN') {
      throw new Error('You cannot modify your own administrative privileges.');
    }
    const now = new Date().toISOString();
    const updated: StaffUser = {
      ...existing,
      permissions: [...new Set(permissions)],
      updatedAt: now,
    };
    usersStore = usersStore.map((u) => (u.id === userId ? updated : u));
    saveUsers(usersStore);
    return updated;
  },

  async updateUserCompanyAccess(
    userId: string,
    companyIds: string[],
    hasAllCompaniesAccess?: boolean,
    actorId?: string
  ): Promise<StaffUser> {
    const existing = await this.getUserById(userId);
    if (actorId && actorId === userId && existing.role === 'SUPER_ADMIN') {
      throw new Error('You cannot modify your own administrative privileges.');
    }
    return this.updateUser(userId, {
      fullName: existing.fullName,
      mobile: existing.mobile,
      designation: existing.designation,
      role: existing.role,
      status: existing.status,
      hasAllCompaniesAccess: hasAllCompaniesAccess ?? existing.hasAllCompaniesAccess,
      assignedCompanyIds: companyIds,
      permissions: existing.permissions,
    });
  },

  async updateUserStatus(
    userId: string,
    status: StaffAccountStatus,
    actorId?: string
  ): Promise<StaffUser> {
    const existing = await this.getUserById(userId);
    if (actorId && actorId === userId && status !== 'ACTIVE') {
      throw new Error('You cannot deactivate your own account.');
    }
    return this.updateUser(userId, {
      fullName: existing.fullName,
      mobile: existing.mobile,
      designation: existing.designation,
      role: existing.role,
      status,
      hasAllCompaniesAccess: existing.hasAllCompaniesAccess,
      assignedCompanyIds: existing.assignedCompanyIds,
      permissions: existing.permissions,
    });
  },
};
