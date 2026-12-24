export type PaymentMethod =
  | 'CASH'
  | 'BANK_TRANSFER'
  | 'UPI'
  | 'QR_SIMULATED'
  | 'CHEQUE'
  | 'OTHER';

export type PaymentStatus =
  | 'RECORDED'
  | 'PENDING'
  | 'CLEARED'
  | 'BOUNCED'
  | 'REVERSED';

export type ChequeClearanceStatus = 'PENDING' | 'CLEARED' | 'BOUNCED';

export interface CompanyPaymentConfig {
  companyId: string;
  upiId?: string;
  payeeName?: string;
  qrPaymentEnabled: boolean;
  bankName?: string;
  bankAccountHolder?: string;
  accountNumberMasked?: string;
  ifscCode?: string;
  paymentInstructions?: string;
}

export interface PaymentMethodDetails {
  // Bank Transfer
  bankName?: string;
  transactionReference?: string;
  accountSummary?: string;
  // UPI
  upiTransactionId?: string;
  payerUpiId?: string;
  // QR (Simulated in prototype)
  qrPayload?: string;
  simulatedReference?: string;
  isSimulatedQr?: boolean;
  // Cheque
  chequeNumber?: string;
  chequeBankName?: string;
  chequeDate?: string;
  expectedClearanceDate?: string;
  chequeStatus?: ChequeClearanceStatus;
  // Other
  otherDescription?: string;
  otherReference?: string;
}

export interface PaymentRecord {
  id: string;
  paymentReference: string;
  receiptNumber: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  customerId: string;
  customerCode: string;
  companyCustomerCode: string;
  customerName: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentDate: string; // YYYY-MM-DD
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  methodDetails: PaymentMethodDetails;
  receivedBy: string;
  notes?: string;
  /** Clearly labels non-verified/simulated prototype entries */
  verificationLabel: 'SIMULATED_PROTOTYPE' | 'MANUALLY_RECORDED';
  createdAt: string;
  updatedAt: string;
}

export interface RecordPaymentPayload {
  companyId: string;
  customerId: string;
  invoiceId: string;
  paymentDate: string;
  amount: number;
  method: PaymentMethod;
  paymentReference?: string;
  receivedBy: string;
  notes?: string;
  methodDetails: PaymentMethodDetails;
}

export interface UpdatePaymentStatusPayload {
  paymentId: string;
  status: PaymentStatus;
  reason?: string;
}

export interface PaymentServiceContract {
  getPayments(): Promise<PaymentRecord[]>;
  getPaymentById(paymentId: string): Promise<PaymentRecord>;
  getPaymentsByInvoiceId(invoiceId: string): Promise<PaymentRecord[]>;
  getCompanyPaymentConfig(companyId: string): Promise<CompanyPaymentConfig>;
  saveCompanyPaymentConfig(config: CompanyPaymentConfig): Promise<CompanyPaymentConfig>;
  recordPayment(payload: RecordPaymentPayload): Promise<PaymentRecord>;
  updatePaymentStatus(payload: UpdatePaymentStatusPayload): Promise<PaymentRecord>;
}