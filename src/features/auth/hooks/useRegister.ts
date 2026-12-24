// src/features/auth/hooks/useRegister.ts
import { useMutation } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { RegisterPayload } from '@/features/auth/types/auth.types';

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => getAuthService().register(payload),
    onError: (error) => normalizeApiError(error),
  });
}   