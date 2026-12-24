// src/features/auth/hooks/useVerifyOTP.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/lib/query-client';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { VerifyOtpPayload } from '@/features/auth/types/auth.types';

export function useVerifyOTP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VerifyOtpPayload) => getAuthService().verifyOtp(payload),
    onSuccess: (data) => {
      if (payloadIsOtpLogin(data.user)) {
        queryClient.setQueryData(authKeys.currentUser(), data.user);
        queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
      }
    },
    onError: (error) => normalizeApiError(error),
  });
}

function payloadIsOtpLogin(user: unknown): boolean {
  return Boolean(user && typeof user === 'object');
}