export type FinancialPeriodPreset =
  | 'TODAY'
  | 'THIS_WEEK'
  | 'THIS_MONTH'
  | 'LAST_MONTH'
  | 'THIS_QUARTER'
  | 'THIS_YEAR'
  | 'LAST_YEAR'
  | 'CUSTOM';

export type ReportExportType =
  | 'OVERVIEW'
  | 'SALES'
  | 'PAYMENTS'
  | 'RECEIVABLES'
  | 'COMPANIES'
  | 'CUSTOMERS'
  | 'INVOICES'
  | 'TAX';

export type InvoiceLifecycleStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export type PaymentMethodType =
  | 'CASH'
  | 'BANK_TRANSFER'
  | 'UPI'
  | 'QR_SIMULATED'
  | 'CHEQUE'
  | 'OTHER';

export type PaymentLifecycleStatus =
  | 'RECORDED'
  | 'PENDING'
  | 'CLEARED'
  | 'BOUNCED'
  | 'REVERSED';

export type AgeingCategory =
  | 'NOT_YET_DUE'
  | 'DAYS_1_30'
  | 'DAYS_31_60'
  | 'DAYS_61_90'
  | 'DAYS_90_PLUS';

export interface ReportDateRange {
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
}

export interface ReportFilterState {
  companyId: string; // 'ALL' for consolidated view
  period: FinancialPeriodPreset;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  customerId?: string;
  includeInactiveCompanies: boolean;
}

export interface PeriodComparisonMetric {
  current: number;
  previous: number;
  delta: number;
  deltaPercent: number | null; // null when previous is 0 (never fabricate %)
}

export interface ReportsOverviewSummary {
  totalSales: PeriodComparisonMetric;
  totalPaymentsReceived: PeriodComparisonMetric;
  totalOutstanding: number; // Point-in-time balance as of reporting date
  totalInvoices: PeriodComparisonMetric;
  customersWithTransactions: PeriodComparisonMetric;
  averageInvoiceValue: PeriodComparisonMetric;
  currency: string;
  periodLabel: string;
  previousPeriodLabel: string;
}

export interface ReportInvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  companyId: string;
  companyName: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  companyCustomerCode: string;
  isGstInvoice: boolean;
  subtotal: number;
  discountTotal: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  grandTotal: number;
  paidAmount: number;
  outstandingAmount: number;
  recordStatus: 'DRAFT' | 'ISSUED';
  status: InvoiceLifecycleStatus;
  currency: string;
}

export interface ReportPaymentRecord {
  id: string;
  paymentReference: string;
  paymentDate: string; // YYYY-MM-DD
  companyId: string;
  companyName: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  companyCustomerCode: string;
  invoiceId: string;
  invoiceNumber: string;
  method: PaymentMethodType;
  amount: number;
  status: PaymentLifecycleStatus;
  isSimulatedOrManual: boolean;
  currency: string;
}

export interface MonthlyTrendPoint {
  monthKey: string; // YYYY-MM
  label: string;
  salesAmount: number;
  collectionAmount: number;
  invoiceCount: number;
  taxAmount: number;
}

export interface StatusDistributionItem {
  status: string;
  label: string;
  count: number;
  amount: number;
}

export interface MethodDistributionItem {
  method: PaymentMethodType;
  label: string;
  count: number;
  recognizedAmount: number;
  pendingAmount: number;
}

export interface SalesReportData {
  totalSales: number;
  grossInvoiceValue: number;
  issuedInvoiceCount: number;
  averageInvoiceValue: number;
  highestInvoice: { invoiceId: string; invoiceNumber: string; amount: number } | null;
  includesGstLabel: string;
  byCompany: Array<{ companyId: string; companyName: string; count: number; total: number }>;
  byMonth: MonthlyTrendPoint[];
  byCustomer: Array<{
    customerId: string;
    customerName: string;
    companyId: string;
    companyName: string;
    companyCustomerCode: string;
    invoiceCount: number;
    totalSales: number;
  }>;
  byStatus: StatusDistributionItem[];
  invoices: ReportInvoiceRecord[];
}

export interface PaymentReportData {
  totalPaymentsReceived: number; // RECORDED + CLEARED only
  transactionCount: number;
  pendingChequeAmount: number;
  clearedChequeAmount: number;
  bouncedAmount: number;
  reversedAmount: number;
  byCompany: Array<{ companyId: string; companyName: string; count: number; total: number }>;
  byMonth: MonthlyTrendPoint[];
  byCustomer: Array<{
    customerId: string;
    customerName: string;
    companyId: string;
    companyName: string;
    count: number;
    total: number;
  }>;
  byMethod: MethodDistributionItem[];
  byStatus: StatusDistributionItem[];
  payments: ReportPaymentRecord[];
}

export interface AgeingBucketReportRow {
  bucket: AgeingCategory;
  label: string;
  invoiceCount: number;
  outstandingAmount: number;
}

export interface ReceivablesReportData {
  totalOutstanding: number;
  totalOverdue: number;
  notYetDueAmount: number;
  outstandingInvoiceCount: number;
  customersWithDuesCount: number;
  ageingOverall: AgeingBucketReportRow[];
  ageingByCompany: Array<{
    companyId: string;
    companyName: string;
    rows: AgeingBucketReportRow[];
  }>;
  byCompany: Array<{
    companyId: string;
    companyName: string;
    outstanding: number;
    overdue: number;
    invoiceCount: number;
  }>;
  byCustomer: Array<{
    customerCompanyAccountId: string;
    customerId: string;
    customerName: string;
    globalCustomerCode: string;
    companyId: string;
    companyName: string;
    companyCustomerCode: string;
    outstanding: number;
    overdue: number;
    invoiceCount: number;
  }>;
  invoices: ReportInvoiceRecord[];
}

export interface CompanyPerformanceRow {
  companyId: string;
  companyName: string;
  companyStatus: 'ACTIVE' | 'INACTIVE';
  totalSales: number;
  totalCollections: number;
  outstandingReceivables: number;
  invoiceCount: number;
  customerCount: number;
  averageInvoiceValue: number;
  collectionRatioPercent: number | null; // null when sales === 0
  collectionRatioBasisNote: string;
  monthlyTrend: MonthlyTrendPoint[];
}

export interface CustomerPerformanceRow {
  customerId: string;
  customerName: string;
  globalCustomerCode: string;
  companyId: string;
  companyName: string;
  companyCustomerCode: string;
  totalSales: number;
  totalPaid: number;
  outstanding: number;
  invoiceCount: number;
  lastTransactionDate: string | null;
  daysSinceLastTransaction: number | null;
}

export interface InvoiceReportData {
  totalInvoices: number;
  draftCount: number;
  issuedCount: number;
  partiallyPaidCount: number;
  paidCount: number;
  overdueCount: number;
  cancelledCount: number;
  averageInvoiceValue: number;
  byStatus: StatusDistributionItem[];
  byCompany: Array<{ companyId: string; companyName: string; count: number; value: number }>;
  byMonth: MonthlyTrendPoint[];
  highValueInvoices: ReportInvoiceRecord[];
}

export interface TaxReportData {
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGstChargedOnIssuedInvoices: number;
  nonGstInvoiceCount: number;
  gstInvoiceCount: number;
  disclaimer: string;
  byCompany: Array<{
    companyId: string;
    companyName: string;
    taxableValue: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalTax: number;
  }>;
  byMonth: Array<{
    monthKey: string;
    label: string;
    taxableValue: number;
    totalTax: number;
  }>;
}

export interface ReportsOverviewPayload {
  overview: ReportsOverviewSummary;
  sales: SalesReportData;
  payments: PaymentReportData;
  receivables: ReceivablesReportData;
  companies: CompanyPerformanceRow[];
  customers: CustomerPerformanceRow[];
  invoices: InvoiceReportData;
  tax: TaxReportData;
}

export interface ReportsServiceContract {
  getReportsOverview(filters: ReportFilterState, refDate?: string): Promise<ReportsOverviewPayload>;
  getSalesReport(filters: ReportFilterState, refDate?: string): Promise<SalesReportData>;
  getPaymentReport(filters: ReportFilterState, refDate?: string): Promise<PaymentReportData>;
  getReceivablesReport(filters: ReportFilterState, refDate?: string): Promise<ReceivablesReportData>;
  getCompanyPerformanceReport(
    filters: ReportFilterState,
    refDate?: string
  ): Promise<CompanyPerformanceRow[]>;
  getCustomerPerformanceReport(
    filters: ReportFilterState,
    refDate?: string
  ): Promise<CustomerPerformanceRow[]>;
  getInvoiceReport(filters: ReportFilterState): Promise<InvoiceReportData>;
  getTaxReport(filters: ReportFilterState): Promise<TaxReportData>;
  exportReport(
    reportType: ReportExportType,
    filters: ReportFilterState,
    refDate?: string
  ): Promise<{ filename: string; csv: string }>;
}
