// src/features/auth/hooks/useCurrentUser.ts
import { useQuery } from '@tanstack/react-query';
import { authKeys } from '@/lib/query-client';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: async () => {
      try {
        return await getAuthService().getCurrentUser();
      } catch (error) {
        const normalized = normalizeApiError(error);
        if (normalized.statusCode === 401) {
          return null;
        }
        throw normalized;
      }
    },
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}