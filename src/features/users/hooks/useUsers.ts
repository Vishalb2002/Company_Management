// useUsers.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userKeys } from '@/features/users/constants/user.constants';
import { getUserService } from '@/features/users/services/user.adapter';
import type { PermissionKey, StaffAccountStatus, StaffRole } from '@/features/users/types/permission.types';
import type { CreateStaffPayload, StaffFilterParams, UpdateStaffPayload } from '@/features/users/types/user.types';

export function useUsers(filters?: StaffFilterParams) {
  return useQuery({
    queryKey: userKeys.list(filters as Record<string, unknown> | undefined),
    queryFn: () => getUserService().getUsers(filters),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => getUserService().createUser(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateStaffPayload }) =>
      getUserService().updateUser(userId, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({ queryKey: userKeys.detail(updated.id) });
    },
  });
}

export function useUpdateUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
      actorId,
    }: {
      userId: string;
      status: StaffAccountStatus;
      actorId?: string;
    }) => getUserService().updateUserStatus(userId, status, actorId),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({ queryKey: userKeys.detail(updated.id) });
    },
  });
}

export function useUpdateUserPermissions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      permissions,
      actorId,
    }: {
      userId: string;
      permissions: PermissionKey[];
      actorId?: string;
    }) => getUserService().updateUserPermissions(userId, permissions, actorId),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({ queryKey: userKeys.detail(updated.id) });
    },
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      role,
      actorId,
    }: {
      userId: string;
      role: StaffRole;
      actorId?: string;
    }) => getUserService().updateUserRole(userId, role, actorId),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({ queryKey: userKeys.detail(updated.id) });
    },
  });
}
