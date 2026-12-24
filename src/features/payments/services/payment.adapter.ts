import { appConfig } from '@/app/config/app.config';
import { mockPaymentService } from '@/features/payments/services/payment.mock';
import { realPaymentService } from '@/features/payments/services/payment.service';
import type { PaymentServiceContract } from '@/features/payments/types/payment.types';

export function getPaymentService(): PaymentServiceContract {
  return appConfig.apiMode === 'api' ? realPaymentService : mockPaymentService;
}