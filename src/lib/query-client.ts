import { QueryClient } from '@tanstack/react-query';
import { AppApiError, normalizeApiError } from '@/lib/api-error';

export const authKeys = {
  all: ['auth'] as const,
  currentUser: () => [...authKeys.all, 'current-user'] as const,
};

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 15, // 15 minutes
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          const appError = normalizeApiError(error);
          if (appError.statusCode && [400, 401, 403, 404, 409, 422].includes(appError.statusCode)) {
            return false;
          }
          return failureCount < 1;
        },
      },
      mutations: {
        retry: false,
        onError: (error) => {
          const normalized = error instanceof AppApiError ? error : normalizeApiError(error);
          return normalized;
        },
      },
    },
  });
}