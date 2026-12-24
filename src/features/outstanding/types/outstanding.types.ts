export type AgeingBucket =
  | 'NOT_YET_DUE'
  | 'DAYS_1_30'
  | 'DAYS_31_60'
  | 'DAYS_61_90'
  | 'DAYS_90_PLUS';

export type OutstandingInvoiceStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'OVERDUE';

export type OutstandingStatusFilter = 'ALL' | OutstandingInvoiceStatus;

export type CompanyVisibilityFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export interface OutstandingDateRange {
  invoiceFromDate?: string; // YYYY-MM-DD
  invoiceToDate?: string; // YYYY-MM-DD
  dueFromDate?: string; // YYYY-MM-DD
  dueToDate?: string; // YYYY-MM-DD
}

export interface OutstandingFilters extends OutstandingDateRange {
  companyId?: string;
  customerId?: string;
  ageingBucket?: AgeingBucket | 'ALL';
  status?: OutstandingStatusFilter;
  companyVisibility?: CompanyVisibilityFilter;
  search?: string;
}

export interface SourceInvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  companyId: string;
  companyName: string;
  companyCode: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  customerCompanyAccountId: string;
  companyCustomerCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  currency: string;
  grandTotal: number;
  recordStatus: 'DRAFT' | 'ISSUED';
  effectiveStatus: 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
}

export interface SourcePaymentRecord {
  id: string;
  invoiceId: string;
  companyId: string;
  customerId: string;
  customerCompanyAccountId: string;
  paymentReference: string;
  paymentDate: string; // YYYY-MM-DD
  amount: number;
  method: 'CASH' | 'BANK_TRANSFER' | 'UPI' | 'QR_SIMULATED' | 'CHEQUE' | 'OTHER';
  status: 'RECORDED' | 'PENDING' | 'CLEARED' | 'BOUNCED' | 'REVERSED';
}

export interface OutstandingInvoiceItem {
  invoiceId: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  customerCompanyAccountId: string;
  companyCustomerCode: string;
  currency: string;
  invoiceAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  overdueDays: number; // 0 when not yet due or settled
  ageingBucket: AgeingBucket;
  status: OutstandingInvoiceStatus;
}

export interface AgeingSummaryRow {
  bucket: AgeingBucket;
  label: string;
  invoiceCount: number;
  outstandingAmount: number;
}

export interface CompanyAgeingBreakdown {
  companyId: string;
  companyName: string;
  rows: AgeingSummaryRow[];
}

export interface CompanyOutstandingRow {
  companyId: string;
  companyName: string;
  companyCode: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  currency: string;
  totalInvoiced: number;
  totalReceived: number;
  outstandingAmount: number;
  overdueAmount: number;
  notYetDueAmount: number;
  customersWithDuesCount: number;
  outstandingInvoicesCount: number;
}

export interface CustomerOutstandingRow {
  customerCompanyAccountId: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  companyCustomerCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  currency: string;
  outstandingInvoicesCount: number;
  totalOutstanding: number;
  overdueAmount: number;
  notYetDueAmount: number;
  oldestDueDate: string;
  maxOverdueDays: number;
}

export interface OutstandingSummaryMetrics {
  totalOutstanding: number;
  totalOverdue: number;
  notYetDue: number;
  partiallyPaidInvoicesCount: number;
  fullyUnpaidInvoicesCount: number;
  totalOutstandingInvoicesCount: number;
  currency: string;
}

export interface CustomerOutstandingDetail {
  customerCompanyAccountId: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  companyCustomerCode: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  currency: string;
  summary: {
    totalOutstanding: number;
    totalOverdue: number;
    notYetDue: number;
    outstandingInvoicesCount: number;
  };
  invoices: OutstandingInvoiceItem[];
  payments: SourcePaymentRecord[];
}

export interface CompanyOutstandingDetail {
  company: CompanyOutstandingRow;
  ageingSummary: AgeingSummaryRow[];
  customers: CustomerOutstandingRow[];
  invoices: OutstandingInvoiceItem[];
}

export interface OutstandingServiceContract {
  getOutstandingSummary(
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<OutstandingSummaryMetrics>;
  getOutstandingInvoices(
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<OutstandingInvoiceItem[]>;
  getOutstandingCustomers(
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<CustomerOutstandingRow[]>;
  getCompanyOutstandingRows(
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<CompanyOutstandingRow[]>;
  getCustomerOutstanding(
    customerCompanyAccountId: string,
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<CustomerOutstandingDetail>;
  getCompanyOutstanding(
    companyId: string,
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<CompanyOutstandingDetail>;
  getAgeingSummary(
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<{
    overall: AgeingSummaryRow[];
    byCompany: CompanyAgeingBreakdown[];
  }>;
  exportOutstandingReport(
    dataset: 'invoices' | 'customers' | 'companies',
    filters?: OutstandingFilters,
    referenceDate?: string
  ): Promise<{ filename: string; csv: string }>;
}
