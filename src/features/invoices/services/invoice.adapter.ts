import { appConfig } from '@/app/config/app.config';
import { mockInvoiceService } from '@/features/invoices/services/invoice.mock';
import { realInvoiceService } from '@/features/invoices/services/invoice.service';
import type { InvoiceServiceContract } from '@/features/invoices/types/invoice.types';

export function getInvoiceService(): InvoiceServiceContract {
  return appConfig.apiMode === 'api' ? realInvoiceService : mockInvoiceService;
}