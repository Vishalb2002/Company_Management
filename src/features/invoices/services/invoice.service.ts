import { apiClient } from '@/lib/axios';
import { INVOICE_ENDPOINTS } from '@/features/invoices/constants/invoice.constants';
import type {
  CreateInvoicePayload,
  InvoiceListItem,
  InvoiceServiceContract,
  UpdateDraftInvoicePayload,
} from '@/features/invoices/types/invoice.types';

export const realInvoiceService: InvoiceServiceContract = {
    async getInvoices(): Promise<InvoiceListItem[]> {
        const { data } = await apiClient.get<
            InvoiceListItem[] | { invoices?: InvoiceListItem[]; }
        >(INVOICE_ENDPOINTS.base);
        if (Array.isArray(data)) return data;
        return Array.isArray(data?.invoices) ? data.invoices : [];
    },

    async getInvoiceById(invoiceId: string): Promise<InvoiceListItem> {
        const { data } = await apiClient.get<InvoiceListItem>(INVOICE_ENDPOINTS.byId(invoiceId));
        return data;
    },

    async previewNextInvoiceNumber(companyId: string, invoiceDate?: string): Promise<string> {
        const { data } = await apiClient.get<{ invoiceNumber: string; }>(
            INVOICE_ENDPOINTS.previewNumber,
            { params: { companyId, invoiceDate } }
        );
        return data.invoiceNumber;
    },

    async createInvoice(payload: CreateInvoicePayload): Promise<InvoiceListItem> {
        const { data } = await apiClient.post<InvoiceListItem>(INVOICE_ENDPOINTS.base, payload);
        return data;
    },

    async updateDraftInvoice(
        invoiceId: string,
        payload: UpdateDraftInvoicePayload
    ): Promise<InvoiceListItem> {
        const { data } = await apiClient.put<InvoiceListItem>(
            INVOICE_ENDPOINTS.byId(invoiceId),
            payload
        );
        return data;
    },

    async cancelInvoice(invoiceId: string, reason?: string): Promise<InvoiceListItem> {
        const { data } = await apiClient.post<InvoiceListItem>(
            INVOICE_ENDPOINTS.cancel(invoiceId),
            { reason }
        );
        return data;
    },
    updatePaymentSummary: function (_invoiceId: string, _arg1: { paidAmount: number; balanceDue: number; effectiveStatus: 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE'; }): unknown {
        throw new Error('Function not implemented.');
    }
};