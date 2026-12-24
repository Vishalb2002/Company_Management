import { apiClient } from '@/lib/axios';
import { PAYMENT_ENDPOINTS } from '@/features/payments/constants/payment.constants';
import type {
  CompanyPaymentConfig,
  PaymentRecord,
  PaymentServiceContract,
  RecordPaymentPayload,
  UpdatePaymentStatusPayload,
} from '@/features/payments/types/payment.types';

export const realPaymentService: PaymentServiceContract = {
  async getPayments(): Promise<PaymentRecord[]> {
    const { data } = await apiClient.get<PaymentRecord[]>(PAYMENT_ENDPOINTS.base);
    return Array.isArray(data) ? data : [];
  },

  async getPaymentById(paymentId: string): Promise<PaymentRecord> {
    const { data } = await apiClient.get<PaymentRecord>(PAYMENT_ENDPOINTS.byId(paymentId));
    return data;
  },

  async getPaymentsByInvoiceId(invoiceId: string): Promise<PaymentRecord[]> {
    const { data } = await apiClient.get<PaymentRecord[]>(PAYMENT_ENDPOINTS.byInvoice(invoiceId));
    return Array.isArray(data) ? data : [];
  },

  async getCompanyPaymentConfig(companyId: string): Promise<CompanyPaymentConfig> {
    const { data } = await apiClient.get<CompanyPaymentConfig>(
      PAYMENT_ENDPOINTS.companyConfig(companyId)
    );
    return data;
  },

  async saveCompanyPaymentConfig(config: CompanyPaymentConfig): Promise<CompanyPaymentConfig> {
    const { data } = await apiClient.put<CompanyPaymentConfig>(
      PAYMENT_ENDPOINTS.companyConfig(config.companyId),
      config
    );
    return data;
  },

  async recordPayment(payload: RecordPaymentPayload): Promise<PaymentRecord> {
    const { data } = await apiClient.post<PaymentRecord>(PAYMENT_ENDPOINTS.base, payload);
    return data;
  },

  async updatePaymentStatus(payload: UpdatePaymentStatusPayload): Promise<PaymentRecord> {
    const { data } = await apiClient.patch<PaymentRecord>(
      PAYMENT_ENDPOINTS.status(payload.paymentId),
      payload
    );
    return data;
  },
};