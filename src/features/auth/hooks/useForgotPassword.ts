// src/features/auth/hooks/useForgotPassword.ts
import { useMutation } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { ForgotPasswordPayload } from '@/features/auth/types/auth.types';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => getAuthService().forgotPassword(payload),
    onError: (error) => normalizeApiError(error),
  });
}