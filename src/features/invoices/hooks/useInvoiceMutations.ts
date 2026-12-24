// src/features/invoices/hooks/useInvoiceMutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeApiError } from '@/lib/api-error';
import { invoiceKeys } from '@/features/invoices/constants/invoice.constants';
import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';
import type {
  CreateInvoicePayload,
  UpdateDraftInvoicePayload,
} from '@/features/invoices/types/invoice.types';

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInvoicePayload) => getInvoiceService().createInvoice(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(invoiceKeys.detail(created.id), created);
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
    onError: (err) => normalizeApiError(err),
  });
}

export function useUpdateDraftInvoice(invoiceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateDraftInvoicePayload) =>
      getInvoiceService().updateDraftInvoice(invoiceId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(invoiceKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
    },
    onError: (err) => normalizeApiError(err),
  });
}

export function useCancelInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, reason }: { invoiceId: string; reason?: string }) =>
      getInvoiceService().cancelInvoice(invoiceId, reason),
    onSuccess: (updated) => {
      queryClient.setQueryData(invoiceKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
    },
    onError: (err) => normalizeApiError(err),
  });
}