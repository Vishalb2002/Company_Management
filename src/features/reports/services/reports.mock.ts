import type {
  ReportFilterState,
  ReportInvoiceRecord,
  ReportPaymentRecord,
  ReportsOverviewPayload,
  ReportsServiceContract,
} from '@/features/reports/types/reports.types';
import {
  buildCompanyPerformanceReport,
  buildComparisonMetric,
  buildCustomerPerformanceReport,
  buildInvoiceReport,
  buildPaymentReport,
  buildReceivablesReport,
  buildSalesReport,
  buildTaxReport,
  filterBaseRecords,
  isWithinRange,
  resolvePeriodRange,
  resolvePreviousEquivalentRange,
  serializeReportToCsv,
} from '@/features/reports/utils/reports.utils';

const MOCK_REPORT_INVOICES: ReportInvoiceRecord[] = [
  {
    id: 'inv_001',
    invoiceNumber: 'APX-2026-0001',
    invoiceDate: '2026-12-04',
    dueDate: '2026-12-18',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    companyCustomerCode: 'CMP-APX01-CUST-001',
    isGstInvoice: true,
    subtotal: 50000,
    discountTotal: 2500,
    taxableValue: 47500,
    cgst: 4275,
    sgst: 4275,
    igst: 0,
    totalTax: 8550,
    grandTotal: 56050,
    paidAmount: 25000,
    outstandingAmount: 31050,
    recordStatus: 'ISSUED',
    status: 'OVERDUE',
    currency: 'INR',
  },
  {
    id: 'inv_002',
    invoiceNumber: 'NST-2026-0001',
    invoiceDate: '2026-12-12',
    dueDate: '2027-01-12',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    companyCustomerCode: 'CMP-NST02-CUST-001',
    isGstInvoice: true,
    subtotal: 40000,
    discountTotal: 0,
    taxableValue: 40000,
    cgst: 0,
    sgst: 0,
    igst: 4800,
    totalTax: 4800,
    grandTotal: 44800,
    paidAmount: 0,
    outstandingAmount: 44800,
    recordStatus: 'ISSUED',
    status: 'ISSUED',
    currency: 'INR',
  },
  {
    id: 'inv_003',
    invoiceNumber: 'VGD-2026-0001',
    invoiceDate: '2026-11-10',
    dueDate: '2026-11-25',
    companyId: 'cmp_03',
    companyName: 'Vanguard Advisory Studio',
    companyStatus: 'INACTIVE',
    customerId: 'gcust_02',
    customerName: 'Neha Kapoor',
    globalCustomerCode: 'CUST-00002',
    companyCustomerCode: 'CMP-VGD03-CUST-002',
    isGstInvoice: false,
    subtotal: 22000,
    discountTotal: 0,
    taxableValue: 22000,
    cgst: 0,
    sgst: 0,
    igst: 0,
    totalTax: 0,
    grandTotal: 22000,
    paidAmount: 22000,
    outstandingAmount: 0,
    recordStatus: 'ISSUED',
    status: 'PAID',
    currency: 'INR',
  },
  {
    id: 'inv_004_draft',
    invoiceNumber: 'APX-2026-DRAFT',
    invoiceDate: '2026-12-20',
    dueDate: '2027-01-20',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_03',
    customerName: 'Rohit Sharma',
    globalCustomerCode: 'CUST-00003',
    companyCustomerCode: 'CMP-APX01-CUST-003',
    isGstInvoice: true,
    subtotal: 15000,
    discountTotal: 0,
    taxableValue: 15000,
    cgst: 1350,
    sgst: 1350,
    igst: 0,
    totalTax: 2700,
    grandTotal: 17700,
    paidAmount: 0,
    outstandingAmount: 0,
    recordStatus: 'DRAFT',
    status: 'DRAFT',
    currency: 'INR',
  },
];

const MOCK_REPORT_PAYMENTS: ReportPaymentRecord[] = [
  {
    id: 'pay_001',
    paymentReference: 'APX-BNK-001',
    paymentDate: '2026-12-08',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    companyCustomerCode: 'CMP-APX01-CUST-001',
    invoiceId: 'inv_001',
    invoiceNumber: 'APX-2026-0001',
    method: 'BANK_TRANSFER',
    amount: 25000,
    status: 'CLEARED',
    isSimulatedOrManual: true,
    currency: 'INR',
  },
  {
    id: 'pay_002_chq',
    paymentReference: 'NST-CHQ-002',
    paymentDate: '2026-12-15',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyStatus: 'ACTIVE',
    customerId: 'gcust_01',
    customerName: 'Harpreet Singh Gill',
    globalCustomerCode: 'CUST-00001',
    companyCustomerCode: 'CMP-NST02-CUST-001',
    invoiceId: 'inv_002',
    invoiceNumber: 'NST-2026-0001',
    method: 'CHEQUE',
    amount: 10000,
    status: 'PENDING',
    isSimulatedOrManual: true,
    currency: 'INR',
  },
  {
    id: 'pay_003',
    paymentReference: 'VGD-UPI-001',
    paymentDate: '2026-11-18',
    companyId: 'cmp_03',
    companyName: 'Vanguard Advisory Studio',
    companyStatus: 'INACTIVE',
    customerId: 'gcust_02',
    customerName: 'Neha Kapoor',
    globalCustomerCode: 'CUST-00002',
    companyCustomerCode: 'CMP-VGD03-CUST-002',
    invoiceId: 'inv_003',
    invoiceNumber: 'VGD-2026-0001',
    method: 'UPI',
    amount: 22000,
    status: 'RECORDED',
    isSimulatedOrManual: true,
    currency: 'INR',
  },
];

function computePayload(
  filters: ReportFilterState,
  refDate = '2026-12-22'
): ReportsOverviewPayload {
  const currentRange = resolvePeriodRange(filters.period, refDate, {
    fromDate: filters.fromDate,
    toDate: filters.toDate,
  });
  const prevRange = resolvePreviousEquivalentRange(currentRange);

  const { invoices, payments } = filterBaseRecords({
    invoices: MOCK_REPORT_INVOICES,
    payments: MOCK_REPORT_PAYMENTS,
    filters,
  });

  const sales = buildSalesReport(invoices, payments, currentRange);
  const prevSales = buildSalesReport(invoices, payments, prevRange);

  const paymentReport = buildPaymentReport(payments, currentRange);
  const prevPaymentReport = buildPaymentReport(payments, prevRange);

  const receivables = buildReceivablesReport(invoices, payments, refDate);
  const companies = buildCompanyPerformanceReport(invoices, payments, currentRange);
  const customers = buildCustomerPerformanceReport(invoices, payments, refDate);
  const invoiceReport = buildInvoiceReport(invoices, currentRange);
  const tax = buildTaxReport(invoices, currentRange);

  const currentCustomersCount = new Set(
    invoices
      .filter((i) => i.recordStatus === 'ISSUED' && isWithinRange(i.invoiceDate, currentRange))
      .map((i) => `${i.companyId}::${i.customerId}`)
  ).size;
  const prevCustomersCount = new Set(
    invoices
      .filter((i) => i.recordStatus === 'ISSUED' && isWithinRange(i.invoiceDate, prevRange))
      .map((i) => `${i.companyId}::${i.customerId}`)
  ).size;

  return {
    overview: {
      totalSales: buildComparisonMetric(sales.totalSales, prevSales.totalSales),
      totalPaymentsReceived: buildComparisonMetric(
        paymentReport.totalPaymentsReceived,
        prevPaymentReport.totalPaymentsReceived
      ),
      totalOutstanding: receivables.totalOutstanding,
      totalInvoices: buildComparisonMetric(
        sales.issuedInvoiceCount,
        prevSales.issuedInvoiceCount
      ),
      customersWithTransactions: buildComparisonMetric(
        currentCustomersCount,
        prevCustomersCount
      ),
      averageInvoiceValue: buildComparisonMetric(
        sales.averageInvoiceValue,
        prevSales.averageInvoiceValue
      ),
      currency: 'INR',
      periodLabel: `${currentRange.fromDate} to ${currentRange.toDate}`,
      previousPeriodLabel: `${prevRange.fromDate} to ${prevRange.toDate}`,
    },
    sales,
    payments: paymentReport,
    receivables,
    companies,
    customers,
    invoices: invoiceReport,
    tax,
  };
}

export const mockReportsService: ReportsServiceContract = {
  async getReportsOverview(filters, refDate) {
    return computePayload(filters, refDate);
  },
  async getSalesReport(filters, refDate) {
    return computePayload(filters, refDate).sales;
  },
  async getPaymentReport(filters, refDate) {
    return computePayload(filters, refDate).payments;
  },
  async getReceivablesReport(filters, refDate) {
    return computePayload(filters, refDate).receivables;
  },
  async getCompanyPerformanceReport(filters, refDate) {
    return computePayload(filters, refDate).companies;
  },
  async getCustomerPerformanceReport(filters, refDate) {
    return computePayload(filters, refDate).customers;
  },
  async getInvoiceReport(filters) {
    return computePayload(filters).invoices;
  },
  async getTaxReport(filters) {
    return computePayload(filters).tax;
  },
  async exportReport(reportType, filters, refDate) {
    const payload = computePayload(filters, refDate);
    return serializeReportToCsv(reportType, payload, new Date().toISOString());
  },
};

