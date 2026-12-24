// src/features/invoices/hooks/useInvoice.ts
import { useQuery } from '@tanstack/react-query';
import { invoiceKeys } from '@/features/invoices/constants/invoice.constants';
import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';

export function useInvoice(invoiceId: string | undefined) {
  return useQuery({
    queryKey: invoiceKeys.detail(invoiceId ?? ''),
    queryFn: () => getInvoiceService().getInvoiceById(invoiceId!),
    enabled: Boolean(invoiceId),
  });
}