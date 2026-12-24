import type {
  AgeingCategory,
  AgeingBucketReportRow,
  CompanyPerformanceRow,
  CustomerPerformanceRow,
  FinancialPeriodPreset,
  InvoiceReportData,
  MethodDistributionItem,
  MonthlyTrendPoint,
  PaymentReportData,
  PeriodComparisonMetric,
  ReceivablesReportData,
  ReportDateRange,
  ReportExportType,
  ReportFilterState,
  ReportInvoiceRecord,
  ReportPaymentRecord,
  ReportsOverviewPayload,
  SalesReportData,
  StatusDistributionItem,
  TaxReportData,
} from '@/features/reports/types/reports.types';

const SCALE = 100;
const MS_PER_DAY = 86_400_000;

export function toPaise(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * SCALE);
}

export function fromPaise(paise: number): number {
  return Math.round(paise) / SCALE;
}

export function roundCurrency(amount: number): number {
  return fromPaise(toPaise(amount));
}

export function formatReportCurrency(amount: number, currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}

function parseIsoUtc(iso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return new Date(Date.UTC(2026, 11, 22));
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function formatIsoUtc(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function resolvePeriodRange(
  period: FinancialPeriodPreset,
  referenceIso = '2026-12-22',
  customRange?: ReportDateRange
): ReportDateRange {
  if (period === 'CUSTOM' && customRange?.fromDate && customRange?.toDate) {
    return { fromDate: customRange.fromDate, toDate: customRange.toDate };
  }

  const ref = parseIsoUtc(referenceIso);
  const year = ref.getUTCFullYear();
  const month = ref.getUTCMonth();

  switch (period) {
    case 'TODAY':
      return { fromDate: referenceIso, toDate: referenceIso };
    case 'THIS_WEEK': {
      const dow = ref.getUTCDay();
      const diffToMonday = dow === 0 ? 6 : dow - 1;
      const start = new Date(ref.getTime() - diffToMonday * MS_PER_DAY);
      return { fromDate: formatIsoUtc(start), toDate: referenceIso };
    }
    case 'LAST_MONTH': {
      const start = new Date(Date.UTC(year, month - 1, 1));
      const end = new Date(Date.UTC(year, month, 0));
      return { fromDate: formatIsoUtc(start), toDate: formatIsoUtc(end) };
    }
    case 'THIS_QUARTER': {
      const qStartMonth = Math.floor(month / 3) * 3;
      const start = new Date(Date.UTC(year, qStartMonth, 1));
      return { fromDate: formatIsoUtc(start), toDate: referenceIso };
    }
    case 'THIS_YEAR':
      return { fromDate: `${year}-01-01`, toDate: referenceIso };
    case 'LAST_YEAR':
      return { fromDate: `${year - 1}-01-01`, toDate: `${year - 1}-12-31` };
    case 'THIS_MONTH':
    case 'CUSTOM':
    default: {
      const start = new Date(Date.UTC(year, month, 1));
      return { fromDate: formatIsoUtc(start), toDate: referenceIso };
    }
  }
}

export function resolvePreviousEquivalentRange(range: ReportDateRange): ReportDateRange {
  const startMs = parseIsoUtc(range.fromDate).getTime();
  const endMs = parseIsoUtc(range.toDate).getTime();
  const spanDays = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY) + 1);
  const prevEnd = new Date(startMs - MS_PER_DAY);
  const prevStart = new Date(prevEnd.getTime() - (spanDays - 1) * MS_PER_DAY);
  return { fromDate: formatIsoUtc(prevStart), toDate: formatIsoUtc(prevEnd) };
}

export function buildComparisonMetric(current: number, previous: number): PeriodComparisonMetric {
  const cur = roundCurrency(current);
  const prev = roundCurrency(previous);
  const delta = roundCurrency(cur - prev);
  const deltaPercent =
    toPaise(prev) === 0 ? null : Math.round(((cur - prev) / prev) * 10000) / 100;
  return { current: cur, previous: prev, delta, deltaPercent };
}

export function isWithinRange(dateIso: string, range: ReportDateRange): boolean {
  if (range.fromDate && dateIso < range.fromDate) return false;
  if (range.toDate && dateIso > range.toDate) return false;
  return true;
}

export function isRecognizedPaymentStatus(status: ReportPaymentRecord['status']): boolean {
  return status === 'RECORDED' || status === 'CLEARED';
}

export function calculateOverdueDays(
  dueDate: string,
  outstandingAmount: number,
  referenceDate: string
): number {
  if (toPaise(outstandingAmount) <= 0) return 0;
  const diff = Math.floor(
    (parseIsoUtc(referenceDate).getTime() - parseIsoUtc(dueDate).getTime()) / MS_PER_DAY
  );
  return diff > 0 ? diff : 0;
}

export function classifyAgeing(overdueDays: number): AgeingCategory {
  if (overdueDays <= 0) return 'NOT_YET_DUE';
  if (overdueDays <= 30) return 'DAYS_1_30';
  if (overdueDays <= 60) return 'DAYS_31_60';
  if (overdueDays <= 90) return 'DAYS_61_90';
  return 'DAYS_90_PLUS';
}

const AGEING_META: ReadonlyArray<{ bucket: AgeingCategory; label: string }> = [
  { bucket: 'NOT_YET_DUE', label: 'Not Yet Due' },
  { bucket: 'DAYS_1_30', label: '1–30 Days Overdue' },
  { bucket: 'DAYS_31_60', label: '31–60 Days Overdue' },
  { bucket: 'DAYS_61_90', label: '61–90 Days Overdue' },
  { bucket: 'DAYS_90_PLUS', label: 'More Than 90 Days Overdue' },
];

export function filterBaseRecords(params: {
  invoices: ReadonlyArray<ReportInvoiceRecord>;
  payments: ReadonlyArray<ReportPaymentRecord>;
  filters: ReportFilterState;
}): {
  invoices: ReportInvoiceRecord[];
  payments: ReportPaymentRecord[];
} {
  const { invoices, payments, filters } = params;

  const filteredInvoices = invoices.filter((inv) => {
    if (!filters.includeInactiveCompanies && inv.companyStatus === 'INACTIVE') return false;
    if (filters.companyId !== 'ALL' && inv.companyId !== filters.companyId) return false;
    if (filters.customerId && filters.customerId !== 'ALL' && inv.customerId !== filters.customerId) {
      return false;
    }
    return true;
  });

  const filteredPayments = payments.filter((pay) => {
    if (!filters.includeInactiveCompanies && pay.companyStatus === 'INACTIVE') return false;
    if (filters.companyId !== 'ALL' && pay.companyId !== filters.companyId) return false;
    if (filters.customerId && filters.customerId !== 'ALL' && pay.customerId !== filters.customerId) {
      return false;
    }
    return true;
  });

  return { invoices: filteredInvoices, payments: filteredPayments };
}


function toMonthKey(dateIso: string): string {
  return dateIso.slice(0, 7);
}

function mergeMonthlyTrends(
  issuedInvoices: ReadonlyArray<ReportInvoiceRecord>,
  recognizedPayments: ReadonlyArray<ReportPaymentRecord>
): MonthlyTrendPoint[] {
  const map = new Map<string, MonthlyTrendPoint>();
  const ensure = (key: string): MonthlyTrendPoint => {
    const found = map.get(key);
    if (found) return found;
    const created: MonthlyTrendPoint = {
      monthKey: key,
      label: key,
      salesAmount: 0,
      collectionAmount: 0,
      invoiceCount: 0,
      taxAmount: 0,
    };
    map.set(key, created);
    return created;
  };

  for (const inv of issuedInvoices) {
    const point = ensure(toMonthKey(inv.invoiceDate));
    point.salesAmount = roundCurrency(point.salesAmount + inv.grandTotal);
    point.invoiceCount += 1;
    point.taxAmount = roundCurrency(point.taxAmount + inv.totalTax);
  }

  for (const pay of recognizedPayments) {
    const point = ensure(toMonthKey(pay.paymentDate));
    point.collectionAmount = roundCurrency(point.collectionAmount + pay.amount);
  }

  return Array.from(map.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export function buildSalesReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  payments: ReadonlyArray<ReportPaymentRecord>,
  range: ReportDateRange
): SalesReportData {
  const issuedInPeriod = invoices.filter(
    (inv) =>
      inv.recordStatus === 'ISSUED' &&
      inv.status !== 'CANCELLED' &&
      isWithinRange(inv.invoiceDate, range)
  );

  const recognizedInPeriod = payments.filter(
    (p) => isRecognizedPaymentStatus(p.status) && isWithinRange(p.paymentDate, range)
  );

  const totalSales = fromPaise(
    issuedInPeriod.reduce((s, inv) => s + toPaise(inv.grandTotal), 0)
  );
  const grossInvoiceValue = fromPaise(
    issuedInPeriod.reduce((s, inv) => s + toPaise(inv.subtotal + inv.totalTax), 0)
  );
  const issuedInvoiceCount = issuedInPeriod.length;
  const averageInvoiceValue =
    issuedInvoiceCount > 0 ? roundCurrency(totalSales / issuedInvoiceCount) : 0;

  let highestInvoice: SalesReportData['highestInvoice'] = null;
  for (const inv of issuedInPeriod) {
    if (!highestInvoice || inv.grandTotal > highestInvoice.amount) {
      highestInvoice = {
        invoiceId: inv.id,
        invoiceNumber: inv.invoiceNumber,
        amount: inv.grandTotal,
      };
    }
  }

  const companyMap = new Map<string, { companyId: string; companyName: string; count: number; total: number }>();
  const customerMap = new Map<
    string,
    {
      customerId: string;
      customerName: string;
      companyId: string;
      companyName: string;
      companyCustomerCode: string;
      invoiceCount: number;
      totalSales: number;
    }
  >();
  const statusMap = new Map<string, StatusDistributionItem>();

  for (const inv of issuedInPeriod) {
    const cRow = companyMap.get(inv.companyId) ?? {
      companyId: inv.companyId,
      companyName: inv.companyName,
      count: 0,
      total: 0,
    };
    cRow.count += 1;
    cRow.total = roundCurrency(cRow.total + inv.grandTotal);
    companyMap.set(inv.companyId, cRow);

    const custKey = `${inv.companyId}::${inv.customerId}`;
    const uRow = customerMap.get(custKey) ?? {
      customerId: inv.customerId,
      customerName: inv.customerName,
      companyId: inv.companyId,
      companyName: inv.companyName,
      companyCustomerCode: inv.companyCustomerCode,
      invoiceCount: 0,
      totalSales: 0,
    };
    uRow.invoiceCount += 1;
    uRow.totalSales = roundCurrency(uRow.totalSales + inv.grandTotal);
    customerMap.set(custKey, uRow);

    const sRow = statusMap.get(inv.status) ?? {
      status: inv.status,
      label: inv.status.replace('_', ' '),
      count: 0,
      amount: 0,
    };
    sRow.count += 1;
    sRow.amount = roundCurrency(sRow.amount + inv.grandTotal);
    statusMap.set(inv.status, sRow);
  }

  return {
    totalSales,
    grossInvoiceValue,
    issuedInvoiceCount,
    averageInvoiceValue,
    highestInvoice,
    includesGstLabel: 'Includes GST on GST-enabled issued invoices; excludes DRAFT & CANCELLED',
    byCompany: Array.from(companyMap.values()).sort((a, b) => b.total - a.total),
    byMonth: mergeMonthlyTrends(issuedInPeriod, recognizedInPeriod),
    byCustomer: Array.from(customerMap.values()).sort((a, b) => b.totalSales - a.totalSales),
    byStatus: Array.from(statusMap.values()),
    invoices: [...issuedInPeriod].sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)),
  };
}

export function buildPaymentReport(
  payments: ReadonlyArray<ReportPaymentRecord>,
  range: ReportDateRange
): PaymentReportData {
  const inPeriod = payments.filter((p) => isWithinRange(p.paymentDate, range));
  const recognized = inPeriod.filter((p) => isRecognizedPaymentStatus(p.status));

  const totalPaymentsReceived = fromPaise(
    recognized.reduce((s, p) => s + toPaise(p.amount), 0)
  );
  const pendingChequeAmount = fromPaise(
    inPeriod
      .filter((p) => p.method === 'CHEQUE' && p.status === 'PENDING')
      .reduce((s, p) => s + toPaise(p.amount), 0)
  );
  const clearedChequeAmount = fromPaise(
    inPeriod
      .filter((p) => p.method === 'CHEQUE' && p.status === 'CLEARED')
      .reduce((s, p) => s + toPaise(p.amount), 0)
  );
  const bouncedAmount = fromPaise(
    inPeriod
      .filter((p) => p.status === 'BOUNCED')
      .reduce((s, p) => s + toPaise(p.amount), 0)
  );
  const reversedAmount = fromPaise(
    inPeriod
      .filter((p) => p.status === 'REVERSED')
      .reduce((s, p) => s + toPaise(p.amount), 0)
  );

  const companyMap = new Map<string, { companyId: string; companyName: string; count: number; total: number }>();
  const customerMap = new Map<
    string,
    {
      customerId: string;
      customerName: string;
      companyId: string;
      companyName: string;
      count: number;
      total: number;
    }
  >();
  const methodMap = new Map<PaymentReportRecord['method'], MethodDistributionItem>();
  const statusMap = new Map<string, StatusDistributionItem>();

  for (const p of inPeriod) {
    if (isRecognizedPaymentStatus(p.status)) {
      const cRow = companyMap.get(p.companyId) ?? {
        companyId: p.companyId,
        companyName: p.companyName,
        count: 0,
        total: 0,
      };
      cRow.count += 1;
      cRow.total = roundCurrency(cRow.total + p.amount);
      companyMap.set(p.companyId, cRow);

      const key = `${p.companyId}::${p.customerId}`;
      const uRow = customerMap.get(key) ?? {
        customerId: p.customerId,
        customerName: p.customerName,
        companyId: p.companyId,
        companyName: p.companyName,
        count: 0,
        total: 0,
      };
      uRow.count += 1;
      uRow.total = roundCurrency(uRow.total + p.amount);
      customerMap.set(key, uRow);
    }

    const mRow = methodMap.get(p.method) ?? {
      method: p.method,
      label: p.method.replace('_', ' '),
      count: 0,
      recognizedAmount: 0,
      pendingAmount: 0,
    };
    mRow.count += 1;
    if (isRecognizedPaymentStatus(p.status)) {
      mRow.recognizedAmount = roundCurrency(mRow.recognizedAmount + p.amount);
    } else if (p.status === 'PENDING') {
      mRow.pendingAmount = roundCurrency(mRow.pendingAmount + p.amount);
    }
    methodMap.set(p.method, mRow);

    const sRow = statusMap.get(p.status) ?? {
      status: p.status,
      label: p.status,
      count: 0,
      amount: 0,
    };
    sRow.count += 1;
    sRow.amount = roundCurrency(sRow.amount + p.amount);
    statusMap.set(p.status, sRow);
  }

  return {
    totalPaymentsReceived,
    transactionCount: inPeriod.length,
    pendingChequeAmount,
    clearedChequeAmount,
    bouncedAmount,
    reversedAmount,
    byCompany: Array.from(companyMap.values()).sort((a, b) => b.total - a.total),
    byMonth: mergeMonthlyTrends([], recognized),
    byCustomer: Array.from(customerMap.values()).sort((a, b) => b.total - a.total),
    byMethod: Array.from(methodMap.values()),
    byStatus: Array.from(statusMap.values()),
    payments: [...inPeriod].sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)),
  };
}

export function buildReceivablesReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  payments: ReadonlyArray<ReportPaymentRecord>,
  referenceDate: string
): ReceivablesReportData {
  const openInvoices = invoices
    .filter((inv) => inv.recordStatus === 'ISSUED' && inv.status !== 'CANCELLED')
    .map((inv) => {
      const validPaid = fromPaise(
        payments
          .filter(
            (p) =>
              p.invoiceId === inv.id &&
              p.companyId === inv.companyId &&
              isRecognizedPaymentStatus(p.status)
          )
          .reduce((s, p) => s + toPaise(p.amount), 0)
      );
      const outstanding = Math.max(0, roundCurrency(inv.grandTotal - validPaid));
      return { ...inv, paidAmount: validPaid, outstandingAmount: outstanding };
    })
    .filter((inv) => toPaise(inv.outstandingAmount) > 0);

  let totalOutstandingPaise = 0;
  let totalOverduePaise = 0;
  let notYetDuePaise = 0;

  const bucketMap = new Map<AgeingCategory, { count: number; amountPaise: number }>();
  for (const m of AGEING_META) {
    bucketMap.set(m.bucket, { count: 0, amountPaise: 0 });
  }

  const companyAgeingMap = new Map<
    string,
    { companyId: string; companyName: string; buckets: Map<AgeingCategory, { count: number; amountPaise: number }> }
  >();
  const companyTotals = new Map<
    string,
    { companyId: string; companyName: string; outstanding: number; overdue: number; invoiceCount: number }
  >();
  const customerTotals = new Map<
    string,
    ReceivablesReportData['byCustomer'][number]
  >();

  for (const inv of openInvoices) {
    const outPaise = toPaise(inv.outstandingAmount);
    totalOutstandingPaise += outPaise;
    const overdueDays = calculateOverdueDays(inv.dueDate, inv.outstandingAmount, referenceDate);
    const bucket = classifyAgeing(overdueDays);

    if (overdueDays > 0) {
      totalOverduePaise += outPaise;
    } else {
      notYetDuePaise += outPaise;
    }

    const bEntry = bucketMap.get(bucket)!;
    bEntry.count += 1;
    bEntry.amountPaise += outPaise;

    const compAgeing = companyAgeingMap.get(inv.companyId) ?? {
      companyId: inv.companyId,
      companyName: inv.companyName,
      buckets: new Map(AGEING_META.map((m) => [m.bucket, { count: 0, amountPaise: 0 }])),
    };
    const caBucket = compAgeing.buckets.get(bucket)!;
    caBucket.count += 1;
    caBucket.amountPaise += outPaise;
    companyAgeingMap.set(inv.companyId, compAgeing);

    const cRow = companyTotals.get(inv.companyId) ?? {
      companyId: inv.companyId,
      companyName: inv.companyName,
      outstanding: 0,
      overdue: 0,
      invoiceCount: 0,
    };
    cRow.outstanding = roundCurrency(cRow.outstanding + inv.outstandingAmount);
    if (overdueDays > 0) cRow.overdue = roundCurrency(cRow.overdue + inv.outstandingAmount);
    cRow.invoiceCount += 1;
    companyTotals.set(inv.companyId, cRow);

    const accountKey = `${inv.companyId}::${inv.customerId}`;
    const uRow = customerTotals.get(accountKey) ?? {
      customerCompanyAccountId: `acct_${inv.companyId}_${inv.customerId}`,
      customerId: inv.customerId,
      customerName: inv.customerName,
      globalCustomerCode: inv.globalCustomerCode,
      companyId: inv.companyId,
      companyName: inv.companyName,
      companyCustomerCode: inv.companyCustomerCode,
      outstanding: 0,
      overdue: 0,
      invoiceCount: 0,
    };
    uRow.outstanding = roundCurrency(uRow.outstanding + inv.outstandingAmount);
    if (overdueDays > 0) uRow.overdue = roundCurrency(uRow.overdue + inv.outstandingAmount);
    uRow.invoiceCount += 1;
    customerTotals.set(accountKey, uRow);
  }

  const ageingOverall: AgeingBucketReportRow[] = AGEING_META.map((m) => {
    const entry = bucketMap.get(m.bucket)!;
    return {
      bucket: m.bucket,
      label: m.label,
      invoiceCount: entry.count,
      outstandingAmount: fromPaise(entry.amountPaise),
    };
  });

  return {
    totalOutstanding: fromPaise(totalOutstandingPaise),
    totalOverdue: fromPaise(totalOverduePaise),
    notYetDueAmount: fromPaise(notYetDuePaise),
    outstandingInvoiceCount: openInvoices.length,
    customersWithDuesCount: customerTotals.size,
    ageingOverall,
    ageingByCompany: Array.from(companyAgeingMap.values()).map((c) => ({
      companyId: c.companyId,
      companyName: c.companyName,
      rows: AGEING_META.map((m) => ({
        bucket: m.bucket,
        label: m.label,
        invoiceCount: c.buckets.get(m.bucket)!.count,
        outstandingAmount: fromPaise(c.buckets.get(m.bucket)!.amountPaise),
      })),
    })),
    byCompany: Array.from(companyTotals.values()).sort((a, b) => b.outstanding - a.outstanding),
    byCustomer: Array.from(customerTotals.values()).sort((a, b) => b.outstanding - a.outstanding),
    invoices: openInvoices,
  };
}

export function buildCompanyPerformanceReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  payments: ReadonlyArray<ReportPaymentRecord>,
  range: ReportDateRange
): CompanyPerformanceRow[] {
  const companyMeta = new Map<string, { companyName: string; status: 'ACTIVE' | 'INACTIVE' }>();
  for (const inv of invoices) {
    companyMeta.set(inv.companyId, { companyName: inv.companyName, status: inv.companyStatus });
  }
  for (const pay of payments) {
    if (!companyMeta.has(pay.companyId)) {
      companyMeta.set(pay.companyId, { companyName: pay.companyName, status: pay.companyStatus });
    }
  }

  return Array.from(companyMeta.entries()).map(([companyId, meta]) => {
    const compInvoices = invoices.filter(
      (i) => i.companyId === companyId && i.recordStatus === 'ISSUED' && i.status !== 'CANCELLED'
    );
    const periodInvoices = compInvoices.filter((i) => isWithinRange(i.invoiceDate, range));
    const compPayments = payments.filter(
      (p) => p.companyId === companyId && isRecognizedPaymentStatus(p.status)
    );
    const periodPayments = compPayments.filter((p) => isWithinRange(p.paymentDate, range));

    const totalSales = fromPaise(periodInvoices.reduce((s, i) => s + toPaise(i.grandTotal), 0));
    const totalCollections = fromPaise(
      periodPayments.reduce((s, p) => s + toPaise(p.amount), 0)
    );
    const outstandingReceivables = fromPaise(
      compInvoices.reduce(
        (s, i) => s + toPaise(Math.max(0, i.grandTotal - i.paidAmount)),
        0
      )
    );
    const invoiceCount = periodInvoices.length;
    const customerIds = new Set(periodInvoices.map((i) => i.customerId));
    const averageInvoiceValue =
      invoiceCount > 0 ? roundCurrency(totalSales / invoiceCount) : 0;
    const collectionRatioPercent =
      toPaise(totalSales) === 0
        ? null
        : Math.round((totalCollections / totalSales) * 10000) / 100;

    return {
      companyId,
      companyName: meta.companyName,
      companyStatus: meta.status,
      totalSales,
      totalCollections,
      outstandingReceivables,
      invoiceCount,
      customerCount: customerIds.size,
      averageInvoiceValue,
      collectionRatioPercent,
      collectionRatioBasisNote:
        'Period collection ratio: recognized payments in period / issued invoice value in period',
      monthlyTrend: mergeMonthlyTrends(periodInvoices, periodPayments),
    };
  });
}

export function buildCustomerPerformanceReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  payments: ReadonlyArray<ReportPaymentRecord>,
  referenceDate: string
): CustomerPerformanceRow[] {
  const map = new Map<string, CustomerPerformanceRow>();

  for (const inv of invoices) {
    if (inv.recordStatus === 'DRAFT' || inv.status === 'CANCELLED') continue;
    const key = `${inv.companyId}::${inv.customerId}`;
    const existing = map.get(key) ?? {
      customerId: inv.customerId,
      customerName: inv.customerName,
      globalCustomerCode: inv.globalCustomerCode,
      companyId: inv.companyId,
      companyName: inv.companyName,
      companyCustomerCode: inv.companyCustomerCode,
      totalSales: 0,
      totalPaid: 0,
      outstanding: 0,
      invoiceCount: 0,
      lastTransactionDate: null,
      daysSinceLastTransaction: null,
    };
    existing.totalSales = roundCurrency(existing.totalSales + inv.grandTotal);
    existing.invoiceCount += 1;
    if (!existing.lastTransactionDate || inv.invoiceDate > existing.lastTransactionDate) {
      existing.lastTransactionDate = inv.invoiceDate;
    }
    map.set(key, existing);
  }

  for (const pay of payments) {
    if (!isRecognizedPaymentStatus(pay.status)) continue;
    const key = `${pay.companyId}::${pay.customerId}`;
    const existing = map.get(key);
    if (!existing) continue;
    existing.totalPaid = roundCurrency(existing.totalPaid + pay.amount);
    if (!existing.lastTransactionDate || pay.paymentDate > existing.lastTransactionDate) {
      existing.lastTransactionDate = pay.paymentDate;
    }
  }

  return Array.from(map.values())
    .map((row) => {
      const outstanding = Math.max(0, roundCurrency(row.totalSales - row.totalPaid));
      const daysSinceLastTransaction = row.lastTransactionDate
        ? Math.max(
            0,
            Math.floor(
              (parseIsoUtc(referenceDate).getTime() -
                parseIsoUtc(row.lastTransactionDate).getTime()) /
                MS_PER_DAY
            )
          )
        : null;
      return { ...row, outstanding, daysSinceLastTransaction };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

export function buildInvoiceReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  range: ReportDateRange
): InvoiceReportData {
  const scoped = invoices.filter((i) => isWithinRange(i.invoiceDate, range));
  const statusMap = new Map<string, StatusDistributionItem>();
  const companyMap = new Map<string, { companyId: string; companyName: string; count: number; value: number }>();

  for (const inv of scoped) {
    const s = statusMap.get(inv.status) ?? {
      status: inv.status,
      label: inv.status.replace('_', ' '),
      count: 0,
      amount: 0,
    };
    s.count += 1;
    s.amount = roundCurrency(s.amount + inv.grandTotal);
    statusMap.set(inv.status, s);

    const c = companyMap.get(inv.companyId) ?? {
      companyId: inv.companyId,
      companyName: inv.companyName,
      count: 0,
      value: 0,
    };
    c.count += 1;
    c.value = roundCurrency(c.value + inv.grandTotal);
    companyMap.set(inv.companyId, c);
  }

  const issued = scoped.filter((i) => i.recordStatus === 'ISSUED' && i.status !== 'CANCELLED');
  const avg =
    issued.length > 0
      ? roundCurrency(issued.reduce((s, i) => s + i.grandTotal, 0) / issued.length)
      : 0;

  return {
    totalInvoices: scoped.length,
    draftCount: scoped.filter((i) => i.status === 'DRAFT').length,
    issuedCount: scoped.filter((i) => i.status === 'ISSUED').length,
    partiallyPaidCount: scoped.filter((i) => i.status === 'PARTIALLY_PAID').length,
    paidCount: scoped.filter((i) => i.status === 'PAID').length,
    overdueCount: scoped.filter((i) => i.status === 'OVERDUE').length,
    cancelledCount: scoped.filter((i) => i.status === 'CANCELLED').length,
    averageInvoiceValue: avg,
    byStatus: Array.from(statusMap.values()),
    byCompany: Array.from(companyMap.values()).sort((a, b) => b.value - a.value),
    byMonth: mergeMonthlyTrends(issued, []),
    highValueInvoices: [...issued].sort((a, b) => b.grandTotal - a.grandTotal).slice(0, 10),
  };
}

export function buildTaxReport(
  invoices: ReadonlyArray<ReportInvoiceRecord>,
  range: ReportDateRange
): TaxReportData {
  const issued = invoices.filter(
    (i) =>
      i.recordStatus === 'ISSUED' &&
      i.status !== 'CANCELLED' &&
      isWithinRange(i.invoiceDate, range)
  );

  const companyMap = new Map<
    string,
    {
      companyId: string;
      companyName: string;
      taxableValue: number;
      cgst: number;
      sgst: number;
      igst: number;
      totalTax: number;
    }
  >();
  const monthMap = new Map<string, { monthKey: string; label: string; taxableValue: number; totalTax: number }>();

  let taxableValue = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  let totalGstChargedOnIssuedInvoices = 0;
  let gstInvoiceCount = 0;
  let nonGstInvoiceCount = 0;

  for (const inv of issued) {
    if (inv.isGstInvoice) {
      gstInvoiceCount += 1;
      taxableValue = roundCurrency(taxableValue + inv.taxableValue);
      cgst = roundCurrency(cgst + inv.cgst);
      sgst = roundCurrency(sgst + inv.sgst);
      igst = roundCurrency(igst + inv.igst);
      totalGstChargedOnIssuedInvoices = roundCurrency(
        totalGstChargedOnIssuedInvoices + inv.totalTax
      );

      const c = companyMap.get(inv.companyId) ?? {
        companyId: inv.companyId,
        companyName: inv.companyName,
        taxableValue: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
      };
      c.taxableValue = roundCurrency(c.taxableValue + inv.taxableValue);
      c.cgst = roundCurrency(c.cgst + inv.cgst);
      c.sgst = roundCurrency(c.sgst + inv.sgst);
      c.igst = roundCurrency(c.igst + inv.igst);
      c.totalTax = roundCurrency(c.totalTax + inv.totalTax);
      companyMap.set(inv.companyId, c);

      const mKey = toMonthKey(inv.invoiceDate);
      const m = monthMap.get(mKey) ?? {
        monthKey: mKey,
        label: mKey,
        taxableValue: 0,
        totalTax: 0,
      };
      m.taxableValue = roundCurrency(m.taxableValue + inv.taxableValue);
      m.totalTax = roundCurrency(m.totalTax + inv.totalTax);
      monthMap.set(mKey, m);
    } else {
      nonGstInvoiceCount += 1;
    }
  }

  return {
    taxableValue,
    cgst,
    sgst,
    igst,
    totalGstChargedOnIssuedInvoices,
    nonGstInvoiceCount,
    gstInvoiceCount,
    disclaimer:
      'Summary of GST charged on issued invoices only — not an official GST return or tax-collected reconciliation.',
    byCompany: Array.from(companyMap.values()),
    byMonth: Array.from(monthMap.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey)),
  };
}

function escapeCsv(v: string | number | null | undefined): string {
  const s = String(v ?? '');
  const q = s.replace(/"/g, '""');
  return /[",\n\r]/.test(q) ? `"${q}"` : q;
}

export function serializeReportToCsv(
  reportType: ReportExportType,
  payload: ReportsOverviewPayload,
  generatedAtIso: string
): { filename: string; csv: string } {
  const lines: string[] = [
    `Report,${escapeCsv(reportType)}`,
    `Generated At,${escapeCsv(generatedAtIso)}`,
    `Period,${escapeCsv(payload.overview.periodLabel)}`,
    '',
  ];

  if (reportType === 'SALES') {
    lines.push('Invoice Number,Date,Company,Customer,Subtotal,Discount,Tax,Total,Status');
    for (const inv of payload.sales.invoices) {
      lines.push(
        [
          inv.invoiceNumber,
          inv.invoiceDate,
          inv.companyName,
          inv.customerName,
          inv.subtotal.toFixed(2),
          inv.discountTotal.toFixed(2),
          inv.totalTax.toFixed(2),
          inv.grandTotal.toFixed(2),
          inv.status,
        ]
          .map(escapeCsv)
          .join(',')
      );
    }
    return { filename: `report-sales-${generatedAtIso.slice(0, 10)}.csv`, csv: lines.join('\n') };
  }

  if (reportType === 'PAYMENTS') {
    lines.push('Reference,Date,Company,Customer,Invoice,Method,Amount,Status');
    for (const p of payload.payments.payments) {
      lines.push(
        [
          p.paymentReference,
          p.paymentDate,
          p.companyName,
          p.customerName,
          p.invoiceNumber,
          p.method,
          p.amount.toFixed(2),
          p.status,
        ]
          .map(escapeCsv)
          .join(',')
      );
    }
    return { filename: `report-payments-${generatedAtIso.slice(0, 10)}.csv`, csv: lines.join('\n') };
  }

  if (reportType === 'RECEIVABLES') {
    lines.push('Invoice Number,Due Date,Company,Customer,Invoice Total,Paid,Outstanding,Status');
    for (const inv of payload.receivables.invoices) {
      lines.push(
        [
          inv.invoiceNumber,
          inv.dueDate,
          inv.companyName,
          inv.customerName,
          inv.grandTotal.toFixed(2),
          inv.paidAmount.toFixed(2),
          inv.outstandingAmount.toFixed(2),
          inv.status,
        ]
          .map(escapeCsv)
          .join(',')
      );
    }
    return {
      filename: `report-receivables-${generatedAtIso.slice(0, 10)}.csv`,
      csv: lines.join('\n'),
    };
  }

  if (reportType === 'CUSTOMERS') {
    lines.push('Customer,Global ID,Company,Company Customer ID,Total Sales,Total Paid,Outstanding,Invoices,Last Txn');
    for (const c of payload.customers) {
      lines.push(
        [
          c.customerName,
          c.globalCustomerCode,
          c.companyName,
          c.companyCustomerCode,
          c.totalSales.toFixed(2),
          c.totalPaid.toFixed(2),
          c.outstanding.toFixed(2),
          c.invoiceCount,
          c.lastTransactionDate ?? '',
        ]
          .map(escapeCsv)
          .join(',')
      );
    }
    return {
      filename: `report-customers-${generatedAtIso.slice(0, 10)}.csv`,
      csv: lines.join('\n'),
    };
  }

  lines.push('Company,Status,Sales,Collections,Outstanding,Invoices,Customers,Avg Invoice,Collection Ratio %');
  for (const c of payload.companies) {
    lines.push(
      [
        c.companyName,
        c.companyStatus,
        c.totalSales.toFixed(2),
        c.totalCollections.toFixed(2),
        c.outstandingReceivables.toFixed(2),
        c.invoiceCount,
        c.customerCount,
        c.averageInvoiceValue.toFixed(2),
        c.collectionRatioPercent ?? 'N/A',
      ]
        .map(escapeCsv)
        .join(',')
    );
  }
  return {
    filename: `report-${reportType.toLowerCase()}-${generatedAtIso.slice(0, 10)}.csv`,
    csv: lines.join('\n'),
  };
}

export function downloadReportCsv(filename: string, csv: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
