// src/features/auth/hooks/useLogout.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/lib/query-client';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => getAuthService().logout(),
    onSettled: () => {
      queryClient.setQueryData(authKeys.currentUser(), null);
      queryClient.removeQueries();
    },
    onError: (error) => normalizeApiError(error),
  });
}