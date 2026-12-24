// src/features/auth/hooks/useResetPassword.ts
import { useMutation } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { ResetPasswordPayload } from '@/features/auth/types/auth.types';

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => getAuthService().resetPassword(payload),
    onError: (error) => normalizeApiError(error),
  });
}