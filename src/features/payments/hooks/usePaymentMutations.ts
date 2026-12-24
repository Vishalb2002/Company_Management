// src/features/payments/hooks/usePaymentMutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { paymentKeys } from '@/features/payments/constants/payment.constants';
import { getPaymentService } from '@/features/payments/services/payment.adapter';
import type {
  CompanyPaymentConfig,
  RecordPaymentPayload,
  UpdatePaymentStatusPayload,
} from '@/features/payments/types/payment.types';

export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordPaymentPayload) => getPaymentService().recordPayment(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentKeys.byInvoice(created.invoiceId) });
    },
    onError: (err) => normalizeApiError(err),
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePaymentStatusPayload) =>
      getPaymentService().updatePaymentStatus(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(paymentKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentKeys.byInvoice(updated.invoiceId) });
    },
    onError: (err) => normalizeApiError(err),
  });
}

export function useSaveCompanyPaymentConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: CompanyPaymentConfig) =>
      getPaymentService().saveCompanyPaymentConfig(config),
    onSuccess: (saved) => {
      queryClient.setQueryData(paymentKeys.companyConfig(saved.companyId), saved);
    },
    onError: (err) => normalizeApiError(err),
  });
}