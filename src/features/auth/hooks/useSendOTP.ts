// src/features/auth/hooks/useSendOTP.ts
import { useMutation } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { getAuthService } from '@/features/auth/services/auth.adapter';
import type { SendOtpPayload } from '@/features/auth/types/auth.types';

export function useSendOTP() {
  return useMutation({
    mutationFn: (payload: SendOtpPayload) => getAuthService().sendOtp(payload),
    onError: (error) => normalizeApiError(error),
  });
}