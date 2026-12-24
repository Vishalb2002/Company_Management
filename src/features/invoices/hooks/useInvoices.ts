// src/features/invoices/hooks/useInvoices.ts
import { useQuery } from '@tanstack/react-query';
import { invoiceKeys } from '@/features/invoices/constants/invoice.constants';
import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';

export function useInvoices() {
  return useQuery({
    queryKey: invoiceKeys.lists(),
    queryFn: () => getInvoiceService().getInvoices(),
  });
}