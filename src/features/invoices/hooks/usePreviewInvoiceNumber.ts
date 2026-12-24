// src/features/invoices/hooks/usePreviewInvoiceNumber.ts
import { useQuery } from '@tanstack/react-query';
import { invoiceKeys } from '@/features/invoices/constants/invoice.constants';
import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';

export function usePreviewInvoiceNumber(companyId: string | undefined, invoiceDate?: string) {
  return useQuery({
    queryKey: invoiceKeys.previewNumber(companyId ?? '', invoiceDate),
    queryFn: () => getInvoiceService().previewNextInvoiceNumber(companyId!, invoiceDate),
    enabled: Boolean(companyId),
  });
}