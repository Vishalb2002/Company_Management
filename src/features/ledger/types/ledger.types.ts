export type LedgerTransactionType =
  | 'OPENING_BALANCE'
  | 'INVOICE'
  | 'PAYMENT'
  | 'DEBIT_ADJUSTMENT'
  | 'CREDIT_ADJUSTMENT'
  | 'CREDIT_NOTE' // Future-ready only
  | 'DEBIT_NOTE'; // Future-ready only

export type LedgerSourceType =
  | 'ACCOUNT_OPENING'
  | 'INVOICE'
  | 'PAYMENT'
  | 'MANUAL_ADJUSTMENT'
  | 'CREDIT_NOTE'
  | 'DEBIT_NOTE';

export type LedgerEntryStatus = 'POSTED' | 'VOIDED' | 'PENDING_REVIEW';

export type BalanceSide = 'DEBIT' | 'CREDIT' | 'SETTLED';

export type AccountLifecycleStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface LedgerTransaction {
  id: string;
  companyId: string;
  customerId: string;
  customerCompanyAccountId: string;
  transactionDate: string; // YYYY-MM-DD
  transactionType: LedgerTransactionType;
  referenceNumber: string;
  description: string;
  debit: number;
  credit: number;
  sourceType: LedgerSourceType;
  sourceId: string;
  status: LedgerEntryStatus;
  reason?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerTransactionWithBalance extends LedgerTransaction {
  runningBalance: number;
  runningBalanceSide: BalanceSide;
}

export interface CustomerCompanyAccountSnapshot {
  customerCompanyAccountId: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  companyGstin?: string;
  companyAddress?: string;
  companyContact?: string;
  customerId: string;
  globalCustomerCode: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  companyCustomerCode: string;
  currency: string;
  accountStatus: AccountLifecycleStatus;
  openingBalance: number;
  openingBalanceSide: 'DEBIT' | 'CREDIT';
}

export interface LedgerSummary {
  customerCompanyAccountId?: string;
  companyId?: string;
  accountCount: number;
  openingBalance: number;
  totalDebit: number;
  totalCredit: number;
  closingBalance: number; // Positive = receivable (debit), negative = advance/credit
  closingBalanceSide: BalanceSide;
  currency: string;
}

export interface LedgerAccountRow {
  account: CustomerCompanyAccountSnapshot;
  openingBalance: number;
  openingBalanceSide: 'DEBIT' | 'CREDIT';
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
  closingBalanceSide: BalanceSide;
  transactionCount: number;
  lastTransactionDate?: string;
}

export interface LedgerDateRange {
  fromDate?: string; // YYYY-MM-DD
  toDate?: string; // YYYY-MM-DD
}

export interface LedgerFilterParams extends LedgerDateRange {
  companyId?: string;
  customerId?: string;
  transactionType?: LedgerTransactionType | 'ALL';
  search?: string;
}

export interface CreateLedgerAdjustmentPayload {
  companyId: string;
  customerId: string;
  customerCompanyAccountId: string;
  transactionDate: string; // YYYY-MM-DD
  adjustmentType: 'DEBIT_ADJUSTMENT' | 'CREDIT_ADJUSTMENT';
  amount: number;
  reason: string;
  referenceNumber?: string;
  createdBy?: string;
}

export interface CustomerStatementData {
  account: CustomerCompanyAccountSnapshot;
  period: LedgerDateRange;
  generatedAt: string;
  openingBalance: number;
  openingBalanceSide: 'DEBIT' | 'CREDIT';
  periodOpeningBalance: number;
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
  closingBalanceSide: BalanceSide;
  entries: LedgerTransactionWithBalance[];
}

/** Source-of-truth inputs fed into the deterministic ledger builder */
export interface LedgerSourceInvoice {
  id: string;
  companyId: string;
  customerId: string;
  customerCompanyAccountId: string;
  invoiceNumber: string;
  invoiceDate: string;
  grandTotal: number;
  recordStatus: 'DRAFT' | 'ISSUED';
  effectiveStatus: 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  description?: string;
}

export interface LedgerSourcePayment {
  id: string;
  companyId: string;
  customerId: string;
  customerCompanyAccountId: string;
  invoiceId: string;
  paymentReference: string;
  paymentDate: string;
  amount: number;
  method: 'CASH' | 'BANK_TRANSFER' | 'UPI' | 'QR_SIMULATED' | 'CHEQUE' | 'OTHER';
  status: 'RECORDED' | 'PENDING' | 'CLEARED' | 'BOUNCED' | 'REVERSED';
  description?: string;
}

export interface LedgerServiceContract {
  getLedgerAccounts(filters?: LedgerFilterParams): Promise<LedgerAccountRow[]>;
  getCustomerLedger(
    customerCompanyAccountId: string,
    filters?: LedgerFilterParams
  ): Promise<{
    account: CustomerCompanyAccountSnapshot;
    summary: LedgerSummary;
    entries: LedgerTransactionWithBalance[];
  }>;
  getLedgerSummary(customerCompanyAccountId: string): Promise<LedgerSummary>;
  createLedgerAdjustment(payload: CreateLedgerAdjustmentPayload): Promise<LedgerTransaction>;
  getCustomerStatement(
    customerCompanyAccountId: string,
    dateRange?: LedgerDateRange
  ): Promise<CustomerStatementData>;
}
