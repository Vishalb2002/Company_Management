import type {
  CompanyOutstandingRow,
  CustomerOutstandingDetail,
  CustomerOutstandingRow,
  OutstandingFilters,
  OutstandingServiceContract,
  SourceInvoiceRecord,
  SourcePaymentRecord,
} from '@/features/outstanding/types/outstanding.types';
import {
  applyOutstandingFilters,
  buildAgeingSummaryRows,
  buildCompaniesCsv,
  buildCompanyAgeingBreakdowns,
  buildCustomersCsv,
  buildInvoicesCsv,
  buildOutstandingInvoiceItems,
  calculateOutstandingSummary,
  getReferenceDateIso,
  groupOutstandingByCompany,
  groupOutstandingByCustomerCompanyAccount,
} from '@/features/outstanding/utils/outstanding.utils';

const SEED_INVOICES: SourceInvoiceRecord[] = [
  {
    id: 'inv_001',
    invoiceNumber: 'APX-2026-0001',
    invoiceDate: '2026-11-01',
    dueDate: '2026-12-01',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyCode: 'CMP-APX01',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    companyCustomerCode: 'CMP-APX01-CUST-001',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 50000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'PARTIALLY_PAID',
  },
  {
    id: 'inv_002',
    invoiceNumber: 'APX-2026-0002',
    invoiceDate: '2026-08-01',
    dueDate: '2026-09-01',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyCode: 'CMP-APX01',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_02',
    customerName: 'Neha Kapoor',
    globalCustomerCode: 'CUST-00002',
    customerCompanyAccountId: 'acct_cmp01_cust02',
    companyCustomerCode: 'CMP-APX01-CUST-002',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 32000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'OVERDUE',
  },
  {
    id: 'inv_003',
    invoiceNumber: 'NST-2026-0001',
    invoiceDate: '2026-04-01',
    dueDate: '2026-05-01',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyCode: 'CMP-NST02',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    customerCompanyAccountId: 'acct_cmp02_cust01',
    companyCustomerCode: 'CMP-NST02-CUST-001',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 45000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'OVERDUE',
  },
  {
    id: 'inv_004',
    invoiceNumber: 'NST-2026-0002',
    invoiceDate: '2026-12-10',
    dueDate: '2027-01-15',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyCode: 'CMP-NST02',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_03',
    customerName: 'Rohit Sharma',
    globalCustomerCode: 'CUST-00003',
    customerCompanyAccountId: 'acct_cmp02_cust03',
    companyCustomerCode: 'CMP-NST02-CUST-003',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 28000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'ISSUED',
  },
  {
    id: 'inv_005_paid',
    invoiceNumber: 'VGD-2026-0001',
    invoiceDate: '2026-10-01',
    dueDate: '2026-10-31',
    companyId: 'cmp_03',
    companyName: 'Vanguard Advisory Studio',
    companyCode: 'CMP-VGD03',
    companyStatus: 'INACTIVE',
    customerId: 'gcust_02',
    customerName: 'Neha Kapoor',
    globalCustomerCode: 'CUST-00002',
    customerCompanyAccountId: 'acct_cmp03_cust02',
    companyCustomerCode: 'CMP-VGD03-CUST-002',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 18000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'PAID',
  },
  {
    id: 'inv_006_draft',
    invoiceNumber: 'APX-2026-DRAFT',
    invoiceDate: '2026-12-20',
    dueDate: '2027-01-20',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyCode: 'CMP-APX01',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    companyCustomerCode: 'CMP-APX01-CUST-001',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 90000,
    recordStatus: 'DRAFT',
    effectiveStatus: 'DRAFT',
  },
  {
    id: 'inv_007_cancelled',
    invoiceNumber: 'NST-2026-CXL',
    invoiceDate: '2026-07-01',
    dueDate: '2026-08-01',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyCode: 'CMP-NST02',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    customerCompanyAccountId: 'acct_cmp02_cust01',
    companyCustomerCode: 'CMP-NST02-CUST-001',
    accountStatus: 'ACTIVE',
    currency: 'INR',
    grandTotal: 60000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'CANCELLED',
  },
];

const SEED_PAYMENTS: SourcePaymentRecord[] = [
  {
    id: 'pay_001',
    invoiceId: 'inv_001',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    paymentReference: 'APX-BNK-001',
    paymentDate: '2026-11-15',
    amount: 20000,
    method: 'BANK_TRANSFER',
    status: 'CLEARED',
  },
  {
    id: 'pay_002_bounced',
    invoiceId: 'inv_002',
    companyId: 'cmp_01',
    customerId: 'gcust_02',
    customerCompanyAccountId: 'acct_cmp01_cust02',
    paymentReference: 'APX-CHQ-002',
    paymentDate: '2026-09-05',
    amount: 32000,
    method: 'CHEQUE',
    status: 'BOUNCED',
  },
  {
    id: 'pay_003_paid',
    invoiceId: 'inv_005_paid',
    companyId: 'cmp_03',
    customerId: 'gcust_02',
    customerCompanyAccountId: 'acct_cmp03_cust02',
    paymentReference: 'VGD-UPI-001',
    paymentDate: '2026-10-20',
    amount: 18000,
    method: 'UPI',
    status: 'RECORDED',
  },
];

export const mockOutstandingService: OutstandingServiceContract = {
  async getOutstandingSummary(filters, referenceDate) {
    const items = await this.getOutstandingInvoices(filters, referenceDate);
    return calculateOutstandingSummary(items, 'INR');
  },

  async getOutstandingInvoices(filters, referenceDate) {
    const built = buildOutstandingInvoiceItems({
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      referenceDate,
    });
    return applyOutstandingFilters(built, filters);
  },

  async getOutstandingCustomers(filters, referenceDate): Promise<CustomerOutstandingRow[]> {
    const items = await this.getOutstandingInvoices(filters, referenceDate);
    return groupOutstandingByCustomerCompanyAccount(items);
  },

  async getCompanyOutstandingRows(filters, referenceDate): Promise<CompanyOutstandingRow[]> {
    const allItems = buildOutstandingInvoiceItems({
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      referenceDate,
    });
    const filteredItems = applyOutstandingFilters(allItems, filters);
    const rows = groupOutstandingByCompany({
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      outstandingItems: filteredItems,
    });

    if (filters?.companyVisibility && filters.companyVisibility !== 'ALL') {
      return rows.filter((r) => r.companyStatus === filters.companyVisibility);
    }
    return rows;
  },

  async getCustomerOutstanding(
    customerCompanyAccountId,
    filters,
    referenceDate
  ): Promise<CustomerOutstandingDetail> {
    const allItems = buildOutstandingInvoiceItems({
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      referenceDate,
    });
    const accountItems = applyOutstandingFilters(
      allItems.filter((i) => i.customerCompanyAccountId === customerCompanyAccountId),
      filters
    );

    if (accountItems.length === 0) {
      throw new Error(`No outstanding dues found for account ${customerCompanyAccountId}`);
    }

    const first = accountItems[0];
    const summary = calculateOutstandingSummary(accountItems, first.currency);
    const invoiceIds = new Set(accountItems.map((i) => i.invoiceId));
    const payments = SEED_PAYMENTS.filter(
      (p) => p.customerCompanyAccountId === customerCompanyAccountId && invoiceIds.has(p.invoiceId)
    );

    return {
      customerCompanyAccountId: first.customerCompanyAccountId,
      companyId: first.companyId,
      companyName: first.companyName,
      companyCode: first.companyCode,
      customerId: first.customerId,
      customerName: first.customerName,
      globalCustomerCode: first.globalCustomerCode,
      companyCustomerCode: first.companyCustomerCode,
      accountStatus: 'ACTIVE',
      currency: first.currency,
      summary: {
        totalOutstanding: summary.totalOutstanding,
        totalOverdue: summary.totalOverdue,
        notYetDue: summary.notYetDue,
        outstandingInvoicesCount: summary.totalOutstandingInvoicesCount,
      },
      invoices: accountItems,
      payments,
    };
  },

  async getCompanyOutstanding(companyId, filters, referenceDate) {
    const companyRows = await this.getCompanyOutstandingRows(filters, referenceDate);
    const company = companyRows.find((r) => r.companyId === companyId);
    if (!company) {
      throw new Error(`Company outstanding record not found for ${companyId}`);
    }

    const invoices = await this.getOutstandingInvoices(
      { ...filters, companyId },
      referenceDate
    );
    const customers = groupOutstandingByCustomerCompanyAccount(invoices);
    const ageingSummary = buildAgeingSummaryRows(invoices);

    return { company, ageingSummary, customers, invoices };
  },

  async getAgeingSummary(filters, referenceDate) {
    const items = await this.getOutstandingInvoices(filters, referenceDate);
    return {
      overall: buildAgeingSummaryRows(items),
      byCompany: buildCompanyAgeingBreakdowns(items),
    };
  },

  async exportOutstandingReport(dataset, filters, referenceDate) {
    const refIso = getReferenceDateIso(referenceDate);
    if (dataset === 'invoices') {
      const rows = await this.getOutstandingInvoices(filters, referenceDate);
      return {
        filename: `outstanding-invoices-${refIso}.csv`,
        csv: buildInvoicesCsv(rows),
      };
    }
    if (dataset === 'customers') {
      const rows = await this.getOutstandingCustomers(filters, referenceDate);
      return {
        filename: `outstanding-customers-${refIso}.csv`,
        csv: buildCustomersCsv(rows),
      };
    }
    const rows = await this.getCompanyOutstandingRows(filters, referenceDate);
    return {
      filename: `outstanding-companies-${refIso}.csv`,
      csv: buildCompaniesCsv(rows),
    };
  },
};
