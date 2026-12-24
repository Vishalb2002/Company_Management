// src/features/auth/hooks/useLogin.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/lib/query-client';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { PasswordLoginPayload } from '@/features/auth/types/auth.types';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PasswordLoginPayload) => getAuthService().loginWithPassword(payload),
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(authKeys.currentUser(), data.user);
      }
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
    },
    onError: (error) => normalizeApiError(error),
  });
}