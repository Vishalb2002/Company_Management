import { AGEING_BUCKETS_ORDER } from '@/features/outstanding/constants/outstanding.constants';
import type {
  AgeingBucket,
  AgeingSummaryRow,
  CompanyAgeingBreakdown,
  CompanyOutstandingRow,
  CustomerOutstandingRow,
  OutstandingFilters,
  OutstandingInvoiceItem,
  OutstandingInvoiceStatus,
  OutstandingSummaryMetrics,
  SourceInvoiceRecord,
  SourcePaymentRecord,
} from '@/features/outstanding/types/outstanding.types';

const SCALE = 100; // Integer paise / 2-decimal precision
const MS_PER_DAY = 86_400_000;

export function toPaise(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * SCALE);
}

export function fromPaise(paise: number): number {
  return Math.round(paise) / SCALE;
}

export function roundAmount(amount: number): number {
  return fromPaise(toPaise(amount));
}

export function formatMoney(amount: number, currency = 'INR'): string {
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

/**
 * Parses YYYY-MM-DD into UTC midnight epoch ms to avoid local timezone drift.
 */
export function parseUtcDateMs(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const parsed = new Date(isoDate);
    return Number.isNaN(parsed.getTime())
      ? 0
      : Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return Date.UTC(year, month, day);
}

/**
 * Centralized reference date resolver (supports explicit override for deterministic testing).
 */
export function getReferenceDateIso(referenceDate?: string): string {
  if (referenceDate && /^\d{4}-\d{2}-\d{2}$/.test(referenceDate.trim())) {
    return referenceDate.trim();
  }
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateOverdueDays(
  dueDate: string,
  outstandingAmount: number,
  referenceDate?: string
): number {
  if (toPaise(outstandingAmount) <= 0) return 0;
  const refMs = parseUtcDateMs(getReferenceDateIso(referenceDate));
  const dueMs = parseUtcDateMs(dueDate);
  const diffDays = Math.floor((refMs - dueMs) / MS_PER_DAY);
  return diffDays > 0 ? diffDays : 0;
}

export function classifyAgeingBucket(overdueDays: number): AgeingBucket {
  if (overdueDays <= 0) return 'NOT_YET_DUE';
  if (overdueDays <= 30) return 'DAYS_1_30';
  if (overdueDays <= 60) return 'DAYS_31_60';
  if (overdueDays <= 90) return 'DAYS_61_90';
  return 'DAYS_90_PLUS';
}

export function getAgeingBucketLabel(bucket: AgeingBucket): string {
  return AGEING_BUCKETS_ORDER.find((b) => b.bucket === bucket)?.label ?? 'Not Yet Due';
}

/**
 * Recognizes only RECORDED and CLEARED payments as valid collected payments.
 * Excludes PENDING, BOUNCED, and REVERSED payments.
 */
export function isValidRecognizedPayment(payment: SourcePaymentRecord): boolean {
  return payment.status === 'RECORDED' || payment.status === 'CLEARED';
}

export function calculateValidPaidAmount(
  invoiceId: string,
  companyId: string,
  payments: ReadonlyArray<SourcePaymentRecord>
): number {
  const totalPaise = payments
    .filter(
      (p) =>
        p.invoiceId === invoiceId &&
        p.companyId === companyId &&
        isValidRecognizedPayment(p)
    )
    .reduce((sum, p) => sum + toPaise(p.amount), 0);
  return fromPaise(totalPaise);
}

export function calculateOutstandingAmount(invoiceTotal: number, validPaidAmount: number): number {
  const remaining = toPaise(invoiceTotal) - toPaise(validPaidAmount);
  return remaining > 0 ? fromPaise(remaining) : 0;
}

export function determineOutstandingStatus(
  paidAmount: number,
  overdueDays: number
): OutstandingInvoiceStatus {
  if (overdueDays > 0) return 'OVERDUE';
  if (toPaise(paidAmount) > 0) return 'PARTIALLY_PAID';
  return 'UNPAID';
}

export function buildOutstandingInvoiceItems(params: {
  invoices: ReadonlyArray<SourceInvoiceRecord>;
  payments: ReadonlyArray<SourcePaymentRecord>;
  referenceDate?: string;
}): OutstandingInvoiceItem[] {
  const { invoices, payments, referenceDate } = params;

  return invoices
    .filter((inv) => inv.recordStatus === 'ISSUED' && inv.effectiveStatus !== 'CANCELLED')
    .map((inv) => {
      const paidAmount = calculateValidPaidAmount(inv.id, inv.companyId, payments);
      const outstandingAmount = calculateOutstandingAmount(inv.grandTotal, paidAmount);
      const overdueDays = calculateOverdueDays(inv.dueDate, outstandingAmount, referenceDate);
      const ageingBucket = classifyAgeingBucket(overdueDays);
      const status = determineOutstandingStatus(paidAmount, overdueDays);

      return {
        invoiceId: inv.id,
        invoiceNumber: inv.invoiceNumber,
        invoiceDate: inv.invoiceDate,
        dueDate: inv.dueDate,
        companyId: inv.companyId,
        companyName: inv.companyName,
        companyCode: inv.companyCode,
        companyStatus: inv.companyStatus,
        customerId: inv.customerId,
        customerName: inv.customerName,
        globalCustomerCode: inv.globalCustomerCode,
        customerCompanyAccountId: inv.customerCompanyAccountId,
        companyCustomerCode: inv.companyCustomerCode,
        currency: inv.currency || 'INR',
        invoiceAmount: roundAmount(inv.grandTotal),
        paidAmount,
        outstandingAmount,
        overdueDays,
        ageingBucket,
        status,
      };
    })
    .filter((item) => toPaise(item.outstandingAmount) > 0);
}

export function applyOutstandingFilters(
  items: ReadonlyArray<OutstandingInvoiceItem>,
  filters?: OutstandingFilters
): OutstandingInvoiceItem[] {
  if (!filters) return [...items];
  const q = filters.search?.trim().toLowerCase() ?? '';

  return items.filter((item) => {
    if (filters.companyId && filters.companyId !== 'ALL' && item.companyId !== filters.companyId) {
      return false;
    }
    if (
      filters.customerId &&
      filters.customerId !== 'ALL' &&
      item.customerId !== filters.customerId
    ) {
      return false;
    }
    if (
      filters.ageingBucket &&
      filters.ageingBucket !== 'ALL' &&
      item.ageingBucket !== filters.ageingBucket
    ) {
      return false;
    }
    if (filters.status && filters.status !== 'ALL' && item.status !== filters.status) {
      return false;
    }
    if (
      filters.companyVisibility &&
      filters.companyVisibility !== 'ALL' &&
      item.companyStatus !== filters.companyVisibility
    ) {
      return false;
    }
    if (filters.invoiceFromDate && item.invoiceDate < filters.invoiceFromDate) return false;
    if (filters.invoiceToDate && item.invoiceDate > filters.invoiceToDate) return false;
    if (filters.dueFromDate && item.dueDate < filters.dueFromDate) return false;
    if (filters.dueToDate && item.dueDate > filters.dueToDate) return false;

    if (q) {
      const matches =
        item.invoiceNumber.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.globalCustomerCode.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q);
      if (!matches) return false;
    }

    return true;
  });
}

export function calculateOutstandingSummary(
  items: ReadonlyArray<OutstandingInvoiceItem>,
  currency = 'INR'
): OutstandingSummaryMetrics {
  let totalOutstandingPaise = 0;
  let totalOverduePaise = 0;
  let notYetDuePaise = 0;
  let partiallyPaidInvoicesCount = 0;
  let fullyUnpaidInvoicesCount = 0;

  for (const item of items) {
    const outPaise = toPaise(item.outstandingAmount);
    totalOutstandingPaise += outPaise;
    if (item.overdueDays > 0) {
      totalOverduePaise += outPaise;
    } else {
      notYetDuePaise += outPaise;
    }
    if (item.status === 'PARTIALLY_PAID') {
      partiallyPaidInvoicesCount += 1;
    } else if (item.status === 'UNPAID') {
      fullyUnpaidInvoicesCount += 1;
    }
  }

  return {
    totalOutstanding: fromPaise(totalOutstandingPaise),
    totalOverdue: fromPaise(totalOverduePaise),
    notYetDue: fromPaise(notYetDuePaise),
    partiallyPaidInvoicesCount,
    fullyUnpaidInvoicesCount,
    totalOutstandingInvoicesCount: items.length,
    currency,
  };
}

export function buildAgeingSummaryRows(
  items: ReadonlyArray<OutstandingInvoiceItem>
): AgeingSummaryRow[] {
  return AGEING_BUCKETS_ORDER.map(({ bucket, label }) => {
    const bucketItems = items.filter((item) => item.ageingBucket === bucket);
    const amountPaise = bucketItems.reduce((sum, i) => sum + toPaise(i.outstandingAmount), 0);
    return {
      bucket,
      label,
      invoiceCount: bucketItems.length,
      outstandingAmount: fromPaise(amountPaise),
    };
  });
}

export function buildCompanyAgeingBreakdowns(
  items: ReadonlyArray<OutstandingInvoiceItem>
): CompanyAgeingBreakdown[] {
  const byCompany = new Map<string, { companyName: string; items: OutstandingInvoiceItem[] }>();
  for (const item of items) {
    const existing = byCompany.get(item.companyId);
    if (existing) {
      existing.items.push(item);
    } else {
      byCompany.set(item.companyId, { companyName: item.companyName, items: [item] });
    }
  }

  return Array.from(byCompany.entries()).map(([companyId, group]) => ({
    companyId,
    companyName: group.companyName,
    rows: buildAgeingSummaryRows(group.items),
  }));
}

export function groupOutstandingByCompany(params: {
  invoices: ReadonlyArray<SourceInvoiceRecord>;
  payments: ReadonlyArray<SourcePaymentRecord>;
  outstandingItems: ReadonlyArray<OutstandingInvoiceItem>;
}): CompanyOutstandingRow[] {
  const { invoices, payments, outstandingItems } = params;
  const companyMap = new Map<
    string,
    {
      companyId: string;
      companyName: string;
      companyCode: string;
      companyStatus: 'ACTIVE' | 'INACTIVE';
      currency: string;
      totalInvoicedPaise: number;
      totalReceivedPaise: number;
    }
  >();

  for (const inv of invoices) {
    if (inv.recordStatus === 'DRAFT' || inv.effectiveStatus === 'CANCELLED') continue;
    const entry = companyMap.get(inv.companyId) ?? {
      companyId: inv.companyId,
      companyName: inv.companyName,
      companyCode: inv.companyCode,
      companyStatus: inv.companyStatus,
      currency: inv.currency || 'INR',
      totalInvoicedPaise: 0,
      totalReceivedPaise: 0,
    };
    entry.totalInvoicedPaise += toPaise(inv.grandTotal);
    const paid = calculateValidPaidAmount(inv.id, inv.companyId, payments);
    entry.totalReceivedPaise += toPaise(paid);
    companyMap.set(inv.companyId, entry);
  }

  return Array.from(companyMap.values()).map((comp) => {
    const compItems = outstandingItems.filter((i) => i.companyId === comp.companyId);
    const outstandingPaise = compItems.reduce((s, i) => s + toPaise(i.outstandingAmount), 0);
    const overduePaise = compItems
      .filter((i) => i.overdueDays > 0)
      .reduce((s, i) => s + toPaise(i.outstandingAmount), 0);
    const notYetDuePaise = Math.max(0, outstandingPaise - overduePaise);
    const distinctCustomers = new Set(compItems.map((i) => i.customerCompanyAccountId));

    return {
      companyId: comp.companyId,
      companyName: comp.companyName,
      companyCode: comp.companyCode,
      companyStatus: comp.companyStatus,
      currency: comp.currency,
      totalInvoiced: fromPaise(comp.totalInvoicedPaise),
      totalReceived: fromPaise(comp.totalReceivedPaise),
      outstandingAmount: fromPaise(outstandingPaise),
      overdueAmount: fromPaise(overduePaise),
      notYetDueAmount: fromPaise(notYetDuePaise),
      customersWithDuesCount: distinctCustomers.size,
      outstandingInvoicesCount: compItems.length,
    };
  });
}

export function groupOutstandingByCustomerCompanyAccount(
  items: ReadonlyArray<OutstandingInvoiceItem>
): CustomerOutstandingRow[] {
  const map = new Map<string, OutstandingInvoiceItem[]>();
  for (const item of items) {
    const list = map.get(item.customerCompanyAccountId) ?? [];
    list.push(item);
    map.set(item.customerCompanyAccountId, list);
  }

  return Array.from(map.entries()).map(([accountId, accountItems]) => {
    const first = accountItems[0];
    const totalOutPaise = accountItems.reduce((s, i) => s + toPaise(i.outstandingAmount), 0);
    const overduePaise = accountItems
      .filter((i) => i.overdueDays > 0)
      .reduce((s, i) => s + toPaise(i.outstandingAmount), 0);
    const oldestDueDate = accountItems
      .map((i) => i.dueDate)
      .sort((a, b) => a.localeCompare(b))[0];
    const maxOverdueDays = accountItems.reduce((m, i) => Math.max(m, i.overdueDays), 0);

    return {
      customerCompanyAccountId: accountId,
      companyId: first.companyId,
      companyName: first.companyName,
      companyCode: first.companyCode,
      customerId: first.customerId,
      customerName: first.customerName,
      globalCustomerCode: first.globalCustomerCode,
      companyCustomerCode: first.companyCustomerCode,
      accountStatus: 'ACTIVE',
      currency: first.currency,
      outstandingInvoicesCount: accountItems.length,
      totalOutstanding: fromPaise(totalOutPaise),
      overdueAmount: fromPaise(overduePaise),
      notYetDueAmount: fromPaise(Math.max(0, totalOutPaise - overduePaise)),
      oldestDueDate,
      maxOverdueDays,
    };
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const escaped = str.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

export function buildInvoicesCsv(rows: ReadonlyArray<OutstandingInvoiceItem>): string {
  const headers = [
    'Invoice Number',
    'Invoice Date',
    'Due Date',
    'Company',
    'Company ID',
    'Customer',
    'Global Customer ID',
    'Company Customer ID',
    'Invoice Amount',
    'Paid Amount',
    'Outstanding',
    'Overdue Days',
    'Ageing Bucket',
    'Status',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.invoiceNumber,
        r.invoiceDate,
        r.dueDate,
        r.companyName,
        r.companyId,
        r.customerName,
        r.globalCustomerCode,
        r.companyCustomerCode,
        r.invoiceAmount.toFixed(2),
        r.paidAmount.toFixed(2),
        r.outstandingAmount.toFixed(2),
        r.overdueDays,
        getAgeingBucketLabel(r.ageingBucket),
        r.status,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\n');
}

export function buildCustomersCsv(rows: ReadonlyArray<CustomerOutstandingRow>): string {
  const headers = [
    'Customer',
    'Global Customer ID',
    'Company',
    'Company Customer ID',
    'Outstanding Invoices',
    'Total Outstanding',
    'Overdue Amount',
    'Oldest Due Date',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.customerName,
        r.globalCustomerCode,
        r.companyName,
        r.companyCustomerCode,
        r.outstandingInvoicesCount,
        r.totalOutstanding.toFixed(2),
        r.overdueAmount.toFixed(2),
        r.oldestDueDate,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\n');
}

export function buildCompaniesCsv(rows: ReadonlyArray<CompanyOutstandingRow>): string {
  const headers = [
    'Company',
    'Company Status',
    'Total Invoiced',
    'Total Received',
    'Outstanding',
    'Overdue',
    'Customers with Dues',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.companyName,
        r.companyStatus,
        r.totalInvoiced.toFixed(2),
        r.totalReceived.toFixed(2),
        r.outstandingAmount.toFixed(2),
        r.overdueAmount.toFixed(2),
        r.customersWithDuesCount,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\n');
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
