import type {
  CompanyOverviewItem,
  DashboardServiceContract,
  DashboardSummaryStats,
  OutstandingDueItem,
  RecentInvoiceItem,
  RecentPaymentItem,
} from '@/features/dashboard/types/dashboard.types';

function delay(ms = 320): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

const MOCK_COMPANIES: CompanyOverviewItem[] = [
  {
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies Pvt. Ltd.',
    companyCode: 'CMP-APX01',
    totalCustomers: 48,
    totalInvoices: 164,
    totalRevenue: 4850000,
    outstandingAmount: 620000,
    status: 'ACTIVE',
  },
  {
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics & Warehousing',
    companyCode: 'CMP-NST02',
    totalCustomers: 31,
    totalInvoices: 112,
    totalRevenue: 3190000,
    outstandingAmount: 415000,
    status: 'ACTIVE',
  },
  {
    companyId: 'cmp_03',
    companyName: 'Vanguard Digital Solutions LLP',
    companyCode: 'CMP-VGD03',
    totalCustomers: 26,
    totalInvoices: 89,
    totalRevenue: 2420000,
    outstandingAmount: 185000,
    status: 'ACTIVE',
  },
  {
    companyId: 'cmp_04',
    companyName: 'Greenfield Agro Trading Co.',
    companyCode: 'CMP-GFA04',
    totalCustomers: 19,
    totalInvoices: 54,
    totalRevenue: 1380000,
    outstandingAmount: 290000,
    status: 'ON_HOLD',
  },
  {
    companyId: 'cmp_05',
    companyName: 'Meridian Packaging Works',
    companyCode: 'CMP-MRD05',
    totalCustomers: 22,
    totalInvoices: 73,
    totalRevenue: 1940000,
    outstandingAmount: 140000,
    status: 'ACTIVE',
  },
  {
    companyId: 'cmp_06',
    companyName: 'Horizon Legacy Ventures',
    companyCode: 'CMP-HRZ06',
    totalCustomers: 9,
    totalInvoices: 28,
    totalRevenue: 640000,
    outstandingAmount: 0,
    status: 'INACTIVE',
  },
];

const MOCK_RECENT_INVOICES: RecentInvoiceItem[] = [
  {
    id: 'inv_101',
    invoiceNumber: 'APX-2026-0418',
    customerId: 'cust_01',
    customerName: 'Bharat Heavy Components',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies Pvt. Ltd.',
    companyCode: 'CMP-APX01',
    invoiceDate: '2026-12-07',
    totalAmount: 245000,
    paymentStatus: 'PAID',
  },
  {
    id: 'inv_102',
    invoiceNumber: 'NST-2026-0294',
    customerId: 'cust_02',
    customerName: 'Metro ColdChain Distributors',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics & Warehousing',
    companyCode: 'CMP-NST02',
    invoiceDate: '2026-12-06',
    totalAmount: 178500,
    paymentStatus: 'PARTIAL',
  },
  {
    id: 'inv_103',
    invoiceNumber: 'VGD-2026-0189',
    customerId: 'cust_03',
    customerName: 'Kiran Retail Technologies',
    companyId: 'cmp_03',
    companyName: 'Vanguard Digital Solutions LLP',
    companyCode: 'CMP-VGD03',
    invoiceDate: '2026-12-04',
    totalAmount: 120000,
    paymentStatus: 'UNPAID',
  },
  {
    id: 'inv_104',
    invoiceNumber: 'GFA-2026-0112',
    customerId: 'cust_04',
    customerName: 'Sutlej Grain Exports',
    companyId: 'cmp_04',
    companyName: 'Greenfield Agro Trading Co.',
    companyCode: 'CMP-GFA04',
    invoiceDate: '2026-11-22',
    totalAmount: 195000,
    paymentStatus: 'OVERDUE',
  },
  {
    id: 'inv_105',
    invoiceNumber: 'MRD-2026-0205',
    customerId: 'cust_05',
    customerName: 'Nova Pharma Labs',
    companyId: 'cmp_05',
    companyName: 'Meridian Packaging Works',
    companyCode: 'CMP-MRD05',
    invoiceDate: '2026-12-02',
    totalAmount: 96000,
    paymentStatus: 'PAID',
  },
];

const MOCK_RECENT_PAYMENTS: RecentPaymentItem[] = [
  {
    id: 'pay_201',
    paymentReference: 'NEFT-88492014',
    customerId: 'cust_01',
    customerName: 'Bharat Heavy Components',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies Pvt. Ltd.',
    companyCode: 'CMP-APX01',
    paymentDate: '2026-12-08',
    amount: 245000,
    paymentMethod: 'BANK_TRANSFER',
  },
  {
    id: 'pay_202',
    paymentReference: 'UPI-6349012874',
    customerId: 'cust_02',
    customerName: 'Metro ColdChain Distributors',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics & Warehousing',
    companyCode: 'CMP-NST02',
    paymentDate: '2026-12-07',
    amount: 100000,
    paymentMethod: 'UPI',
  },
  {
    id: 'pay_203',
    paymentReference: 'RTGS-55019283',
    customerId: 'cust_05',
    customerName: 'Nova Pharma Labs',
    companyId: 'cmp_05',
    companyName: 'Meridian Packaging Works',
    companyCode: 'CMP-MRD05',
    paymentDate: '2026-12-05',
    amount: 96000,
    paymentMethod: 'BANK_TRANSFER',
  },
  {
    id: 'pay_204',
    paymentReference: 'CHQ-004819',
    customerId: 'cust_06',
    customerName: 'Eastern Steel Fabricators',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies Pvt. Ltd.',
    companyCode: 'CMP-APX01',
    paymentDate: '2026-12-03',
    amount: 162000,
    paymentMethod: 'CHEQUE',
  },
];

const MOCK_OUTSTANDING_DUES: OutstandingDueItem[] = [
  {
    id: 'due_301',
    invoiceId: 'inv_104',
    invoiceNumber: 'GFA-2026-0112',
    customerId: 'cust_04',
    customerName: 'Sutlej Grain Exports',
    companyId: 'cmp_04',
    companyName: 'Greenfield Agro Trading Co.',
    companyCode: 'CMP-GFA04',
    outstandingAmount: 195000,
    dueDate: '2026-12-02',
  },
  {
    id: 'due_302',
    invoiceId: 'inv_098',
    invoiceNumber: 'APX-2026-0391',
    customerId: 'cust_07',
    customerName: 'Shivalik Engineering Works',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies Pvt. Ltd.',
    companyCode: 'CMP-APX01',
    outstandingAmount: 310000,
    dueDate: '2026-12-05',
  },
  {
    id: 'due_303',
    invoiceId: 'inv_102',
    invoiceNumber: 'NST-2026-0294',
    customerId: 'cust_02',
    customerName: 'Metro ColdChain Distributors',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics & Warehousing',
    companyCode: 'CMP-NST02',
    outstandingAmount: 78500,
    dueDate: '2026-12-16',
  },
  {
    id: 'due_304',
    invoiceId: 'inv_103',
    invoiceNumber: 'VGD-2026-0189',
    customerId: 'cust_03',
    customerName: 'Kiran Retail Technologies',
    companyId: 'cmp_03',
    companyName: 'Vanguard Digital Solutions LLP',
    companyCode: 'CMP-VGD03',
    outstandingAmount: 120000,
    dueDate: '2026-12-19',
  },
];

export const mockDashboardService: DashboardServiceContract = {
  async getDashboardStats(): Promise<DashboardSummaryStats> {
    await delay();
    const totalCompanies = MOCK_COMPANIES.length;
    const totalCustomers = MOCK_COMPANIES.reduce((sum, c) => sum + c.totalCustomers, 0);
    const totalInvoices = MOCK_COMPANIES.reduce((sum, c) => sum + c.totalInvoices, 0);
    const totalRevenue = MOCK_COMPANIES.reduce((sum, c) => sum + c.totalRevenue, 0);
    const totalOutstandingDues = MOCK_COMPANIES.reduce((sum, c) => sum + c.outstandingAmount, 0);
    const totalPaymentsReceived = totalRevenue - totalOutstandingDues;

    return {
      totalCompanies,
      totalCustomers,
      totalInvoices,
      totalRevenue,
      totalPaymentsReceived,
      totalOutstandingDues,
      currencyCode: 'INR',
    };
  },

  async getCompanyOverview(): Promise<CompanyOverviewItem[]> {
    await delay();
    return [...MOCK_COMPANIES];
  },

  async getRecentInvoices(): Promise<RecentInvoiceItem[]> {
    await delay();
    return [...MOCK_RECENT_INVOICES];
  },

  async getRecentPayments(): Promise<RecentPaymentItem[]> {
    await delay();
    return [...MOCK_RECENT_PAYMENTS];
  },

  async getOutstandingDues(): Promise<OutstandingDueItem[]> {
    await delay();
    return [...MOCK_OUTSTANDING_DUES];
  },
};