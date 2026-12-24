export type CompanyStatus = 'ACTIVE' | 'INACTIVE' | 'ON_HOLD';

export type InvoicePaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';

export type PaymentMethod = 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'CASH' | 'CARD';

export interface DashboardSummaryStats {
  totalCompanies: number;
  totalCustomers: number;
  totalInvoices: number;
  totalRevenue: number;
  totalPaymentsReceived: number;
  totalOutstandingDues: number;
  currencyCode: string;
}

export interface CompanyOverviewItem {
  companyId: string;
  companyName: string;
  companyCode: string;
  totalCustomers: number;
  totalInvoices: number;
  totalRevenue: number;
  outstandingAmount: number;
  status: CompanyStatus;
}

export interface RecentInvoiceItem {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  invoiceDate: string; // ISO date string
  totalAmount: number;
  paymentStatus: InvoicePaymentStatus;
}

export interface RecentPaymentItem {
  id: string;
  paymentReference: string;
  customerId: string;
  customerName: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  paymentDate: string; // ISO date string
  amount: number;
  paymentMethod: PaymentMethod;
}

export interface OutstandingDueItem {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  outstandingAmount: number;
  dueDate: string; // ISO date string
}

export interface DashboardServiceContract {
  getDashboardStats(): Promise<DashboardSummaryStats>;
  getCompanyOverview(): Promise<CompanyOverviewItem[]>;
  getRecentInvoices(): Promise<RecentInvoiceItem[]>;
  getRecentPayments(): Promise<RecentPaymentItem[]>;
  getOutstandingDues(): Promise<OutstandingDueItem[]>;
}