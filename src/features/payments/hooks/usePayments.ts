// src/features/payments/hooks/usePayments.ts
import { useQuery } from '@tanstack/react-query';
import { paymentKeys } from '@/features/payments/constants/payment.constants';
import { getPaymentService } from '@/features/payments/services/payment.adapter';

export function usePayments() {
  return useQuery({
    queryKey: paymentKeys.lists(),
    queryFn: () => getPaymentService().getPayments(),
  });
}

export function usePayment(paymentId: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.detail(paymentId ?? ''),
    queryFn: () => getPaymentService().getPaymentById(paymentId!),
    enabled: Boolean(paymentId),
  });
}

export function usePaymentsByInvoice(invoiceId: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.byInvoice(invoiceId ?? ''),
    queryFn: () => getPaymentService().getPaymentsByInvoiceId(invoiceId!),
    enabled: Boolean(invoiceId),
  });
}