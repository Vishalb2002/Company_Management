import { AppApiError } from '@/lib/api-error';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import { getCustomerService } from '@/features/customers/services/customer.adapter';
import { getInvoiceService } from '@/features/invoices/services/invoice.adapter';
import {
  calculateCollectedAmount,
  generatePaymentReference,
  isPaymentCollected,
} from '@/features/payments/utils/payment.utils';
import type {
  CompanyPaymentConfig,
  PaymentRecord,
  PaymentServiceContract,
  PaymentStatus,
  RecordPaymentPayload,
  UpdatePaymentStatusPayload,
} from '@/features/payments/types/payment.types';

const STORAGE_KEY = 'ca_prototype_payments_v1';

interface PersistedPaymentsState {
  payments: PaymentRecord[];
  configsByCompanyId: Record<string, CompanyPaymentConfig>;
}

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildSeedPaymentsState(): PersistedPaymentsState {
  const configsByCompanyId: Record<string, CompanyPaymentConfig> = {
    cmp_01: {
      companyId: 'cmp_01',
      upiId: 'apex.supplies@okicici',
      payeeName: 'Apex Industrial Supplies',
      qrPaymentEnabled: true,
      bankName: 'HDFC Bank',
      bankAccountHolder: 'Apex Industrial Supplies',
      accountNumberMasked: 'XXXXXX4821',
      ifscCode: 'HDFC0001234',
      paymentInstructions: 'Quote invoice number in transfer remarks.',
    },
    cmp_02: {
      companyId: 'cmp_02',
      upiId: 'northstar.logistics@okaxis',
      payeeName: 'Northstar Logistics',
      qrPaymentEnabled: true,
      bankName: 'ICICI Bank',
      bankAccountHolder: 'Northstar Logistics',
      accountNumberMasked: 'XXXXXX7712',
      ifscCode: 'ICIC0005678',
    },
    cmp_03: {
      companyId: 'cmp_03',
      qrPaymentEnabled: false,
      bankName: 'State Bank of India',
      bankAccountHolder: 'Vanguard Advisory Studio',
      accountNumberMasked: 'XXXXXX9011',
      ifscCode: 'SBIN0004321',
    },
  };

  const payments: PaymentRecord[] = [
    {
      id: 'pay_001',
      paymentReference: 'APX-BNK-100001',
      receiptNumber: 'RCP-APX-0001',
      companyId: 'cmp_01',
      companyName: 'Apex Industrial Supplies',
      companyCode: 'CMP-APX01',
      customerId: 'gcust_01',
      customerCode: 'CUST-00001',
      companyCustomerCode: 'CMP-APX01-CUST-001',
      customerName: 'Harpreet Singh Gill',
      invoiceId: 'inv_001',
      invoiceNumber: 'APX-2026-0001',
      paymentDate: '2026-11-12',
      amount: 20000,
      currency: 'INR',
      method: 'BANK_TRANSFER',
      status: 'CLEARED',
      methodDetails: {
        bankName: 'HDFC Bank',
        transactionReference: 'NEFT2611120091',
        accountSummary: 'HDFC · XXXXXX4821',
      },
      receivedBy: 'Accounts Desk',
      verificationLabel: 'MANUALLY_RECORDED',
      createdAt: '2026-11-12T11:00:00.000Z',
      updatedAt: '2026-11-12T11:00:00.000Z',
    },
    {
      id: 'pay_002',
      paymentReference: 'NST-CHQ-100002',
      receiptNumber: 'RCP-NST-0001',
      companyId: 'cmp_02',
      companyName: 'Northstar Logistics',
      companyCode: 'CMP-NST02',
      customerId: 'gcust_02',
      customerCode: 'CUST-00002',
      companyCustomerCode: 'CMP-NST02-CUST-002',
      customerName: 'Neha Kapoor',
      invoiceId: 'inv_002',
      invoiceNumber: 'NST-2026-0001',
      paymentDate: '2026-12-05',
      amount: 15000,
      currency: 'INR',
      method: 'CHEQUE',
      status: 'PENDING',
      methodDetails: {
        chequeNumber: '449812',
        chequeBankName: 'Axis Bank',
        chequeDate: '2026-12-05',
        expectedClearanceDate: '2026-12-14',
        chequeStatus: 'PENDING',
      },
      receivedBy: 'Billing Officer',
      notes: 'Pending bank clearance; not counted as collected cash.',
      verificationLabel: 'MANUALLY_RECORDED',
      createdAt: '2026-12-05T15:30:00.000Z',
      updatedAt: '2026-12-05T15:30:00.000Z',
    },
  ];

  return { payments, configsByCompanyId };
}

function loadPaymentsState(): PersistedPaymentsState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = buildSeedPaymentsState();
      savePaymentsState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as PersistedPaymentsState;
    if (!Array.isArray(parsed.payments)) return buildSeedPaymentsState();
    return {
      payments: parsed.payments,
      configsByCompanyId: parsed.configsByCompanyId ?? {},
    };
  } catch {
    return buildSeedPaymentsState();
  }
}

function savePaymentsState(state: PersistedPaymentsState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in prototype
  }
}

let paymentsState = loadPaymentsState();

export const mockPaymentService: PaymentServiceContract = {
  async getPayments(): Promise<PaymentRecord[]> {
    await delay();
    return [...paymentsState.payments];
  },

  async getPaymentById(paymentId: string): Promise<PaymentRecord> {
    await delay(150);
    const found = paymentsState.payments.find((p) => p.id === paymentId);
    if (!found) {
      throw new AppApiError({
        message: 'Payment record not found.',
        statusCode: 404,
        code: 'PAYMENT_NOT_FOUND',
      });
    }
    return found;
  },

  async getPaymentsByInvoiceId(invoiceId: string): Promise<PaymentRecord[]> {
    await delay(120);
    return paymentsState.payments.filter((p) => p.invoiceId === invoiceId);
  },

  async getCompanyPaymentConfig(companyId: string): Promise<CompanyPaymentConfig> {
    await delay(100);
    return (
      paymentsState.configsByCompanyId[companyId] ?? {
        companyId,
        qrPaymentEnabled: false,
      }
    );
  },

  async saveCompanyPaymentConfig(config: CompanyPaymentConfig): Promise<CompanyPaymentConfig> {
    await delay(160);
    paymentsState = {
      ...paymentsState,
      configsByCompanyId: {
        ...paymentsState.configsByCompanyId,
        [config.companyId]: { ...config },
      },
    };
    savePaymentsState(paymentsState);
    return config;
  },

  async recordPayment(payload: RecordPaymentPayload): Promise<PaymentRecord> {
    await delay();
    const companies = await getCompanyService().getCompanies();
    const company = companies.find((c) => c.companyId === payload.companyId);
    if (!company) {
      throw new AppApiError({
        message: 'Selected company does not exist.',
        statusCode: 404,
        code: 'COMPANY_NOT_FOUND',
      });
    }

    const customerDetail = await getCustomerService().getCustomerById(payload.customerId);
    const assoc = customerDetail.associations.find((a) => a.companyId === payload.companyId);
    if (!assoc) {
      throw new AppApiError({
        message: 'Customer is not associated with the selected company.',
        statusCode: 400,
        code: 'INVALID_CUSTOMER_COMPANY',
      });
    }

    const invoice = await getInvoiceService().getInvoiceById(payload.invoiceId);
    if (invoice.companyId !== payload.companyId || invoice.customerId !== payload.customerId) {
      throw new AppApiError({
        message: 'Invoice does not match the selected company and customer.',
        statusCode: 400,
        code: 'INVOICE_MISMATCH',
      });
    }
    if (invoice.effectiveStatus === 'CANCELLED' || invoice.recordStatus === 'DRAFT') {
      throw new AppApiError({
        message: 'Payments can only be recorded against active issued invoices.',
        statusCode: 400,
        code: 'INVOICE_INELIGIBLE',
      });
    }

    const existingForInvoice = paymentsState.payments.filter(
      (p) => p.invoiceId === payload.invoiceId
    );
    const alreadyCollected = calculateCollectedAmount(existingForInvoice);
    const remainingBalance = Math.max(0, invoice.totals.grandTotal - alreadyCollected);

    const initialStatus: PaymentStatus =
      payload.method === 'CHEQUE'
        ? payload.methodDetails.chequeStatus ?? 'PENDING'
        : 'RECORDED';

    if (isPaymentCollected(initialStatus) && payload.amount > remainingBalance + 0.001) {
      throw new AppApiError({
        message: `Payment amount exceeds remaining invoice balance (${remainingBalance.toFixed(2)}).`,
        statusCode: 400,
        code: 'OVERPAYMENT_NOT_ALLOWED',
      });
    }

    const now = new Date().toISOString();
    const seq = paymentsState.payments.length + 1;
    const reference =
      payload.paymentReference?.trim() ||
      generatePaymentReference(payload.method, company.companyCode);

    const created: PaymentRecord = {
      id: `pay_${Date.now().toString(36)}`,
      paymentReference: reference,
      receiptNumber: `RCP-${company.companyCode.slice(-4)}-${String(seq).padStart(4, '0')}`,
      companyId: company.companyId,
      companyName: company.companyName,
      companyCode: company.companyCode,
      customerId: customerDetail.customer.id,
      customerCode: customerDetail.customer.customerCode,
      companyCustomerCode: assoc.companyCustomerCode,
      customerName: customerDetail.customer.fullName,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      paymentDate: payload.paymentDate,
      amount: payload.amount,
      currency: company.settings.defaultCurrency || 'INR',
      method: payload.method,
      status: initialStatus,
      methodDetails: {
        ...payload.methodDetails,
        isSimulatedQr: payload.method === 'QR_SIMULATED',
      },
      receivedBy: payload.receivedBy.trim(),
      notes: payload.notes?.trim() || undefined,
      verificationLabel:
        payload.method === 'QR_SIMULATED' ? 'SIMULATED_PROTOTYPE' : 'MANUALLY_RECORDED',
      createdAt: now,
      updatedAt: now,
    };

    paymentsState = {
      ...paymentsState,
      payments: [created, ...paymentsState.payments],
    };
    savePaymentsState(paymentsState);
    return created;
  },

  async updatePaymentStatus(payload: UpdatePaymentStatusPayload): Promise<PaymentRecord> {
    await delay(180);
    const idx = paymentsState.payments.findIndex((p) => p.id === payload.paymentId);
    if (idx === -1) {
      throw new AppApiError({
        message: 'Payment record not found.',
        statusCode: 404,
        code: 'PAYMENT_NOT_FOUND',
      });
    }

    const existing = paymentsState.payments[idx];
    const updated: PaymentRecord = {
      ...existing,
      status: payload.status,
      methodDetails:
        existing.method === 'CHEQUE' &&
        (payload.status === 'PENDING' ||
          payload.status === 'CLEARED' ||
          payload.status === 'BOUNCED')
          ? { ...existing.methodDetails, chequeStatus: payload.status }
          : existing.methodDetails,
      notes: payload.reason
        ? [existing.notes, `Status note: ${payload.reason}`].filter(Boolean).join(' | ')
        : existing.notes,
      updatedAt: new Date().toISOString(),
    };

    paymentsState = {
      ...paymentsState,
      payments: paymentsState.payments.map((p) => (p.id === payload.paymentId ? updated : p)),
    };
    savePaymentsState(paymentsState);
    return updated;
  },
};