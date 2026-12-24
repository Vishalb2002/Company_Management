import type {
  BalanceSide,
  CustomerCompanyAccountSnapshot,
  LedgerAccountRow,
  LedgerDateRange,
  LedgerSourceInvoice,
  LedgerSourcePayment,
  LedgerSummary,
  LedgerTransaction,
  LedgerTransactionWithBalance,
} from '@/features/ledger/types/ledger.types';

const SCALE = 100; // Paise / 2-decimal integer arithmetic

export function toMinorUnits(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * SCALE);
}

export function fromMinorUnits(minor: number): number {
  return Math.round(minor) / SCALE;
}

export function roundMoney(amount: number): number {
  return fromMinorUnits(toMinorUnits(amount));
}

export function classifyBalanceSide(signedAmount: number): BalanceSide {
  const minor = toMinorUnits(signedAmount);
  if (minor > 0) return 'DEBIT';
  if (minor < 0) return 'CREDIT';
  return 'SETTLED';
}

export function formatLedgerCurrency(amount: number, currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}

export function formatBalanceWithSide(signedAmount: number, currency = 'INR'): string {
  const minor = toMinorUnits(signedAmount);
  const absFormatted = formatLedgerCurrency(Math.abs(fromMinorUnits(minor)), currency);
  if (minor > 0) return `${absFormatted} Dr`;
  if (minor < 0) return `${absFormatted} Cr`;
  return `${absFormatted}`;
}

export function getOpeningSignedAmount(account: CustomerCompanyAccountSnapshot): number {
  const absMinor = Math.abs(toMinorUnits(account.openingBalance));
  const signedMinor = account.openingBalanceSide === 'CREDIT' ? -absMinor : absMinor;
  return fromMinorUnits(signedMinor);
}

const TRANSACTION_TYPE_ORDER: Record<LedgerTransaction['transactionType'], number> = {
  OPENING_BALANCE: 0,
  INVOICE: 1,
  DEBIT_ADJUSTMENT: 2,
  DEBIT_NOTE: 3,
  PAYMENT: 4,
  CREDIT_ADJUSTMENT: 5,
  CREDIT_NOTE: 6,
};

/**
 * Deterministic chronological sorting with stable tie-breakers so running
 * balances remain consistent across re-renders and exports.
 */
export function sortLedgerTransactions(
  entries: ReadonlyArray<LedgerTransaction>
): LedgerTransaction[] {
  return [...entries].sort((a, b) => {
    const byDate = a.transactionDate.localeCompare(b.transactionDate);
    if (byDate !== 0) return byDate;
    const byCreated = a.createdAt.localeCompare(b.createdAt);
    if (byCreated !== 0) return byCreated;
    const byType =
      (TRANSACTION_TYPE_ORDER[a.transactionType] ?? 99) -
      (TRANSACTION_TYPE_ORDER[b.transactionType] ?? 99);
    if (byType !== 0) return byType;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Computes Running Balance = Previous Balance + Debit - Credit using integer paise arithmetic.
 */
export function computeRunningBalances(
  entries: ReadonlyArray<LedgerTransaction>,
  initialBalance = 0
): LedgerTransactionWithBalance[] {
  const sorted = sortLedgerTransactions(entries);
  let runningMinor = toMinorUnits(initialBalance);

  return sorted.map((entry) => {
    const debitMinor = entry.status === 'POSTED' ? toMinorUnits(entry.debit) : 0;
    const creditMinor = entry.status === 'POSTED' ? toMinorUnits(entry.credit) : 0;
    runningMinor = runningMinor + debitMinor - creditMinor;
    const runningBalance = fromMinorUnits(runningMinor);

    return {
      ...entry,
      runningBalance,
      runningBalanceSide: classifyBalanceSide(runningBalance),
    };
  });
}

/**
 * Derives company-isolated ledger transactions from:
 * 1. Opening balance entry (never duplicated)
 * 2. Issued, non-cancelled invoices (DRAFT and CANCELLED excluded)
 * 3. RECORDED or CLEARED payments matching the same company, customer, and account
 *    (PENDING, BOUNCED, and REVERSED payments excluded)
 * 4. Approved manual adjustments (stored separately)
 */
export function buildAccountLedgerTransactions(params: {
  account: CustomerCompanyAccountSnapshot;
  invoices: ReadonlyArray<LedgerSourceInvoice>;
  payments: ReadonlyArray<LedgerSourcePayment>;
  adjustments: ReadonlyArray<LedgerTransaction>;
}): LedgerTransaction[] {
  const { account, invoices, payments, adjustments } = params;

  const openingSigned = getOpeningSignedAmount(account);
  const openingMinor = toMinorUnits(openingSigned);

  const openingEntry: LedgerTransaction = {
    id: `open_${account.customerCompanyAccountId}`,
    companyId: account.companyId,
    customerId: account.customerId,
    customerCompanyAccountId: account.customerCompanyAccountId,
    transactionDate: '1970-01-01',
    transactionType: 'OPENING_BALANCE',
    referenceNumber: `OB-${account.companyCustomerCode}`,
    description:
      openingMinor < 0
        ? 'Account Opening Balance (Credit / Advance)'
        : 'Account Opening Balance (Debit / Receivable)',
    debit: openingMinor > 0 ? fromMinorUnits(openingMinor) : 0,
    credit: openingMinor < 0 ? fromMinorUnits(Math.abs(openingMinor)) : 0,
    sourceType: 'ACCOUNT_OPENING',
    sourceId: account.customerCompanyAccountId,
    status: 'POSTED',
    createdAt: '1970-01-01T00:00:00.000Z',
    updatedAt: '1970-01-01T00:00:00.000Z',
  };

  const validInvoiceIds = new Set<string>();
  const invoiceEntries: LedgerTransaction[] = invoices
    .filter(
      (inv) =>
        inv.companyId === account.companyId &&
        inv.customerId === account.customerId &&
        inv.customerCompanyAccountId === account.customerCompanyAccountId &&
        inv.recordStatus === 'ISSUED' &&
        inv.effectiveStatus !== 'CANCELLED' &&
        inv.effectiveStatus !== 'DRAFT'
    )
    .map((inv) => {
      validInvoiceIds.add(inv.id);
      return {
        id: `ldg_inv_${inv.id}`,
        companyId: inv.companyId,
        customerId: inv.customerId,
        customerCompanyAccountId: inv.customerCompanyAccountId,
        transactionDate: inv.invoiceDate,
        transactionType: 'INVOICE',
        referenceNumber: inv.invoiceNumber,
        description: inv.description ?? `Invoice ${inv.invoiceNumber}`,
        debit: roundMoney(inv.grandTotal),
        credit: 0,
        sourceType: 'INVOICE',
        sourceId: inv.id,
        status: 'POSTED',
        createdAt: `${inv.invoiceDate}T09:00:00.000Z`,
        updatedAt: `${inv.invoiceDate}T09:00:00.000Z`,
      };
    });

  const paymentEntries: LedgerTransaction[] = payments
    .filter(
      (pay) =>
        pay.companyId === account.companyId &&
        pay.customerId === account.customerId &&
        pay.customerCompanyAccountId === account.customerCompanyAccountId &&
        validInvoiceIds.has(pay.invoiceId) &&
        (pay.status === 'RECORDED' || pay.status === 'CLEARED')
    )
    .map((pay) => ({
      id: `ldg_pay_${pay.id}`,
      companyId: pay.companyId,
      customerId: pay.customerId,
      customerCompanyAccountId: pay.customerCompanyAccountId,
      transactionDate: pay.paymentDate,
      transactionType: 'PAYMENT',
      referenceNumber: pay.paymentReference,
      description: pay.description ?? `Payment (${pay.method})`,
      debit: 0,
      credit: roundMoney(pay.amount),
      sourceType: 'PAYMENT',
      sourceId: pay.id,
      status: 'POSTED',
      createdAt: `${pay.paymentDate}T12:00:00.000Z`,
      updatedAt: `${pay.paymentDate}T12:00:00.000Z`,
    }));

  const adjustmentEntries = adjustments.filter(
    (adj) =>
      adj.companyId === account.companyId &&
      adj.customerId === account.customerId &&
      adj.customerCompanyAccountId === account.customerCompanyAccountId &&
      adj.status === 'POSTED'
  );

  return sortLedgerTransactions([
    openingEntry,
    ...invoiceEntries,
    ...paymentEntries,
    ...adjustmentEntries,
  ]);
}

export function summarizeAccountLedger(
  account: CustomerCompanyAccountSnapshot,
  entries: ReadonlyArray<LedgerTransaction>
): LedgerSummary {
  const posted = entries.filter((e) => e.status === 'POSTED');
  const totalDebitMinor = posted.reduce((acc, e) => acc + toMinorUnits(e.debit), 0);
  const totalCreditMinor = posted.reduce((acc, e) => acc + toMinorUnits(e.credit), 0);
  const closingMinor = totalDebitMinor - totalCreditMinor;

  const totalDebit = fromMinorUnits(totalDebitMinor);
  const totalCredit = fromMinorUnits(totalCreditMinor);
  const closingBalance = fromMinorUnits(closingMinor);

  return {
    customerCompanyAccountId: account.customerCompanyAccountId,
    companyId: account.companyId,
    accountCount: 1,
    openingBalance: roundMoney(account.openingBalance),
    totalDebit,
    totalCredit,
    closingBalance,
    closingBalanceSide: classifyBalanceSide(closingBalance),
    currency: account.currency,
  };
}

export function buildLedgerAccountRow(
  account: CustomerCompanyAccountSnapshot,
  entries: ReadonlyArray<LedgerTransaction>
): LedgerAccountRow {
  const summary = summarizeAccountLedger(account, entries);
  const nonOpening = entries.filter((e) => e.transactionType !== 'OPENING_BALANCE');
  const lastEntry = nonOpening.length > 0 ? nonOpening[nonOpening.length - 1] : undefined;

  return {
    account,
    openingBalance: summary.openingBalance,
    openingBalanceSide: account.openingBalanceSide,
    totalDebit: summary.totalDebit,
    totalCredit: summary.totalCredit,
    closingBalance: summary.closingBalance,
    closingBalanceSide: summary.closingBalanceSide,
    transactionCount: entries.length,
    lastTransactionDate: lastEntry?.transactionDate,
  };
}

export function filterTransactionsByDateRange(
  entries: ReadonlyArray<LedgerTransactionWithBalance>,
  dateRange?: LedgerDateRange
): LedgerTransactionWithBalance[] {
  if (!dateRange?.fromDate && !dateRange?.toDate) {
    return [...entries];
  }
  return entries.filter((entry) => {
    if (entry.transactionType === 'OPENING_BALANCE') return false;
    if (dateRange.fromDate && entry.transactionDate < dateRange.fromDate) return false;
    if (dateRange.toDate && entry.transactionDate > dateRange.toDate) return false;
    return true;
  });
}

export function aggregateOverviewSummary(
  rows: ReadonlyArray<LedgerAccountRow>,
  currency = 'INR'
): LedgerSummary {
  const totalDebitMinor = rows.reduce((sum, r) => sum + toMinorUnits(r.totalDebit), 0);
  const totalCreditMinor = rows.reduce((sum, r) => sum + toMinorUnits(r.totalCredit), 0);
  const closingMinor = rows.reduce((sum, r) => sum + toMinorUnits(r.closingBalance), 0);
  const openingMinor = rows.reduce((sum, r) => {
    const abs = Math.abs(toMinorUnits(r.openingBalance));
    return sum + (r.openingBalanceSide === 'CREDIT' ? -abs : abs);
  }, 0);

  const closingBalance = fromMinorUnits(closingMinor);
  return {
    accountCount: rows.length,
    openingBalance: fromMinorUnits(openingMinor),
    totalDebit: fromMinorUnits(totalDebitMinor),
    totalCredit: fromMinorUnits(totalCreditMinor),
    closingBalance,
    closingBalanceSide: classifyBalanceSide(closingBalance),
    currency,
  };
}
