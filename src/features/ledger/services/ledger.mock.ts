import { LEDGER_STORAGE_KEYS } from '@/features/ledger/constants/ledger.constants';
import type {
  CreateLedgerAdjustmentPayload,
  CustomerCompanyAccountSnapshot,
  CustomerStatementData,
  LedgerAccountRow,
  LedgerDateRange,
  LedgerFilterParams,
  LedgerServiceContract,
  LedgerSourceInvoice,
  LedgerSourcePayment,
  LedgerSummary,
  LedgerTransaction,
  LedgerTransactionWithBalance,
} from '@/features/ledger/types/ledger.types';
import {
  aggregateOverviewSummary,
  buildAccountLedgerTransactions,
  buildLedgerAccountRow,
  computeRunningBalances,
  filterTransactionsByDateRange,
  getOpeningSignedAmount,
  roundMoney,
  summarizeAccountLedger,
} from '@/features/ledger/utils/ledger.utils';

const SEED_ACCOUNTS: CustomerCompanyAccountSnapshot[] = [
  {
    customerCompanyAccountId: 'acct_cmp01_cust01',
    companyId: 'cmp_01',
    companyName: 'Apex Industrial Supplies',
    companyCode: 'CMP-APX01',
    companyGstin: '03AABCA1234F1Z5',
    companyAddress: 'Plot 14, Focal Point, Jalandhar, Punjab 144004',
    companyContact: '+91 98140 00001 · accounts@apexindustrial.in',
    customerId: 'gcust_01',
    globalCustomerCode: 'CUST-00001',
    customerName: 'Amit Sharma',
    customerPhone: '+91 98765 11111',
    customerEmail: 'amit.sharma@example.com',
    customerAddress: 'Model Town, Jalandhar, Punjab',
    companyCustomerCode: 'A-CUST-001',
    currency: 'INR',
    accountStatus: 'ACTIVE',
    openingBalance: 5000,
    openingBalanceSide: 'DEBIT',
  },
  {
    customerCompanyAccountId: 'acct_cmp02_cust01',
    companyId: 'cmp_02',
    companyName: 'Northstar Logistics',
    companyCode: 'CMP-NST02',
    companyGstin: '04AABCN5678G1Z2',
    companyAddress: 'Industrial Area Phase II, Chandigarh 160002',
    companyContact: '+91 98140 00002 · billing@northstarlogistics.in',
    customerId: 'gcust_01',
    globalCustomerCode: 'CUST-00001',
    customerName: 'Amit Sharma',
    customerPhone: '+91 98765 11111',
    customerEmail: 'amit.sharma@example.com',
    customerAddress: 'Model Town, Jalandhar, Punjab',
    companyCustomerCode: 'B-CUST-025',
    currency: 'INR',
    accountStatus: 'ACTIVE',
    openingBalance: 2500,
    openingBalanceSide: 'CREDIT',
  },
  {
    customerCompanyAccountId: 'acct_cmp03_cust02',
    companyId: 'cmp_03',
    companyName: 'Vanguard Advisory Studio',
    companyCode: 'CMP-VGD03',
    companyAddress: 'Civil Lines, Ludhiana, Punjab 141001',
    companyContact: '+91 98140 00003 · finance@vanguardstudio.in',
    customerId: 'gcust_02',
    globalCustomerCode: 'CUST-00002',
    customerName: 'Neha Kapoor',
    customerPhone: '+91 98765 22222',
    customerEmail: 'neha.kapoor@example.com',
    customerAddress: 'Sector 17, Chandigarh',
    companyCustomerCode: 'C-CUST-014',
    currency: 'INR',
    accountStatus: 'ACTIVE',
    openingBalance: 0,
    openingBalanceSide: 'DEBIT',
  },
];

const SEED_INVOICES: LedgerSourceInvoice[] = [
  {
    id: 'inv_001',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceNumber: 'APX-2026-0001',
    invoiceDate: '2026-12-03',
    grandTotal: 10000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'PARTIALLY_PAID',
    description: 'Industrial fasteners & valves',
  },
  {
    id: 'inv_002',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceNumber: 'APX-2026-0002',
    invoiceDate: '2026-12-08',
    grandTotal: 4000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'PARTIALLY_PAID',
    description: 'Dispatch packaging materials',
  },
  {
    id: 'inv_draft_01',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceNumber: 'APX-2026-DRAFT-1',
    invoiceDate: '2026-12-19',
    grandTotal: 25000,
    recordStatus: 'DRAFT',
    effectiveStatus: 'DRAFT',
    description: 'Draft quote — must not post to ledger',
  },
  {
    id: 'inv_cmp02_01',
    companyId: 'cmp_02',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp02_cust01',
    invoiceNumber: 'NST-2026-0001',
    invoiceDate: '2026-12-06',
    grandTotal: 12000,
    recordStatus: 'ISSUED',
    effectiveStatus: 'ISSUED',
    description: 'Freight haulage Jalandhar–Delhi',
  },
];

const SEED_PAYMENTS: LedgerSourcePayment[] = [
  {
    id: 'pay_001',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceId: 'inv_001',
    paymentReference: 'PAY-001',
    paymentDate: '2026-12-05',
    amount: 6000,
    method: 'BANK_TRANSFER',
    status: 'CLEARED',
    description: 'NEFT partial settlement',
  },
  {
    id: 'pay_002',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceId: 'inv_002',
    paymentReference: 'PAY-002',
    paymentDate: '2026-12-10',
    amount: 3000,
    method: 'UPI',
    status: 'RECORDED',
    description: 'UPI payment against INV-002',
  },
  {
    id: 'pay_pending_chq',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    invoiceId: 'inv_002',
    paymentReference: 'CHQ-9901',
    paymentDate: '2026-12-12',
    amount: 5000,
    method: 'CHEQUE',
    status: 'PENDING',
    description: 'Pending cheque — excluded from credit balance',
  },
];

const SEED_ADJUSTMENTS: LedgerTransaction[] = [
  {
    id: 'adj_seed_01',
    companyId: 'cmp_01',
    customerId: 'gcust_01',
    customerCompanyAccountId: 'acct_cmp01_cust01',
    transactionDate: '2026-12-14',
    transactionType: 'CREDIT_ADJUSTMENT',
    referenceNumber: 'ADJ-2026-0001',
    description: 'Volume rebate adjustment approved by finance',
    debit: 0,
    credit: 1000,
    sourceType: 'MANUAL_ADJUSTMENT',
    sourceId: 'adj_seed_01',
    status: 'POSTED',
    reason: 'Agreed Q4 trade rebate',
    createdBy: 'Accounts Desk',
    createdAt: '2026-12-14T10:00:00.000Z',
    updatedAt: '2026-12-14T10:00:00.000Z',
  },
];

function loadAdjustments(): LedgerTransaction[] {
  if (typeof window === 'undefined') return [...SEED_ADJUSTMENTS];
  try {
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEYS.adjustments);
    if (!raw) {
      window.localStorage.setItem(
        LEDGER_STORAGE_KEYS.adjustments,
        JSON.stringify(SEED_ADJUSTMENTS)
      );
      return [...SEED_ADJUSTMENTS];
    }
    const parsed = JSON.parse(raw) as LedgerTransaction[];
    return Array.isArray(parsed) ? parsed : [...SEED_ADJUSTMENTS];
  } catch {
    return [...SEED_ADJUSTMENTS];
  }
}

function saveAdjustments(adjustments: LedgerTransaction[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEDGER_STORAGE_KEYS.adjustments, JSON.stringify(adjustments));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

let adjustmentsStore: LedgerTransaction[] = loadAdjustments();

export const mockLedgerService: LedgerServiceContract = {
  async getLedgerAccounts(filters?: LedgerFilterParams): Promise<LedgerAccountRow[]> {
    const rows = SEED_ACCOUNTS.map((account) => {
      const entries = buildAccountLedgerTransactions({
        account,
        invoices: SEED_INVOICES,
        payments: SEED_PAYMENTS,
        adjustments: adjustmentsStore,
      });
      return buildLedgerAccountRow(account, entries);
    });

    const q = filters?.search?.trim().toLowerCase() ?? '';
    return rows.filter((row) => {
      if (filters?.companyId && filters.companyId !== 'ALL' && row.account.companyId !== filters.companyId) {
        return false;
      }
      if (filters?.customerId && filters.customerId !== 'ALL' && row.account.customerId !== filters.customerId) {
        return false;
      }
      if (q) {
        const matchName = row.account.customerName.toLowerCase().includes(q);
        const matchGlobal = row.account.globalCustomerCode.toLowerCase().includes(q);
        const matchCompanyCode = row.account.companyCustomerCode.toLowerCase().includes(q);
        const matchCompany = row.account.companyName.toLowerCase().includes(q);
        if (!matchName && !matchGlobal && !matchCompanyCode && !matchCompany) return false;
      }
      return true;
    });
  },

  async getCustomerLedger(customerCompanyAccountId: string, filters?: LedgerFilterParams) {
    const account = SEED_ACCOUNTS.find(
      (a) => a.customerCompanyAccountId === customerCompanyAccountId
    );
    if (!account) {
      throw new Error(`Ledger account not found: ${customerCompanyAccountId}`);
    }

    const rawEntries = buildAccountLedgerTransactions({
      account,
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      adjustments: adjustmentsStore,
    });

    const withBalances = computeRunningBalances(rawEntries, 0);

    const filtered = withBalances.filter((entry) => {
      if (
        filters?.transactionType &&
        filters.transactionType !== 'ALL' &&
        entry.transactionType !== filters.transactionType
      ) {
        return false;
      }
      if (filters?.fromDate && entry.transactionDate < filters.fromDate) return false;
      if (filters?.toDate && entry.transactionDate > filters.toDate) return false;
      if (filters?.search?.trim()) {
        const q = filters.search.trim().toLowerCase();
        const hit =
          entry.referenceNumber.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    const summary = summarizeAccountLedger(account, rawEntries);
    return { account, summary, entries: filtered };
  },

  async getLedgerSummary(customerCompanyAccountId: string): Promise<LedgerSummary> {
    const { summary } = await this.getCustomerLedger(customerCompanyAccountId);
    return summary;
  },

  async createLedgerAdjustment(
    payload: CreateLedgerAdjustmentPayload
  ): Promise<LedgerTransaction> {
    const account = SEED_ACCOUNTS.find(
      (a) => a.customerCompanyAccountId === payload.customerCompanyAccountId
    );
    if (!account) {
      throw new Error('Selected customer-company account does not exist.');
    }
    if (account.companyId !== payload.companyId || account.customerId !== payload.customerId) {
      throw new Error('Adjustment company/customer does not match the selected ledger account.');
    }
    if (account.accountStatus !== 'ACTIVE') {
      throw new Error('Adjustments are only permitted on ACTIVE customer-company accounts.');
    }

    const now = new Date().toISOString();
    const seq = adjustmentsStore.length + 1;
    const isDebit = payload.adjustmentType === 'DEBIT_ADJUSTMENT';

    const entry: LedgerTransaction = {
      id: `adj_${Date.now().toString(36)}`,
      companyId: payload.companyId,
      customerId: payload.customerId,
      customerCompanyAccountId: payload.customerCompanyAccountId,
      transactionDate: payload.transactionDate,
      transactionType: payload.adjustmentType,
      referenceNumber:
        payload.referenceNumber?.trim() ||
        `ADJ-${account.companyCode.slice(-3)}-${String(seq).padStart(4, '0')}`,
      description: payload.reason.trim(),
      debit: isDebit ? roundMoney(payload.amount) : 0,
      credit: isDebit ? 0 : roundMoney(payload.amount),
      sourceType: 'MANUAL_ADJUSTMENT',
      sourceId: '',
      status: 'POSTED',
      reason: payload.reason.trim(),
      createdBy: payload.createdBy ?? 'Finance Desk',
      createdAt: now,
      updatedAt: now,
    };
    entry.sourceId = entry.id;

    adjustmentsStore = [...adjustmentsStore, entry];
    saveAdjustments(adjustmentsStore);
    return entry;
  },

  async getCustomerStatement(
    customerCompanyAccountId: string,
    dateRange?: LedgerDateRange
  ): Promise<CustomerStatementData> {
    const account = SEED_ACCOUNTS.find(
      (a) => a.customerCompanyAccountId === customerCompanyAccountId
    );
    if (!account) {
      throw new Error(`Ledger account not found: ${customerCompanyAccountId}`);
    }

    const rawEntries = buildAccountLedgerTransactions({
      account,
      invoices: SEED_INVOICES,
      payments: SEED_PAYMENTS,
      adjustments: adjustmentsStore,
    });
    const allWithBalances = computeRunningBalances(rawEntries, 0);
    const periodEntries = filterTransactionsByDateRange(allWithBalances, dateRange);

    const priorEntries = dateRange?.fromDate
      ? allWithBalances.filter(
          (e) => e.transactionType !== 'OPENING_BALANCE' && e.transactionDate < dateRange.fromDate!
        )
      : [];

    const openingSigned = getOpeningSignedAmount(account);
    const priorNet = priorEntries.reduce((sum, e) => sum + e.debit - e.credit, 0);
    const periodOpeningBalance = roundMoney(openingSigned + priorNet);

    const periodDebit = roundMoney(periodEntries.reduce((sum, e) => sum + e.debit, 0));
    const periodCredit = roundMoney(periodEntries.reduce((sum, e) => sum + e.credit, 0));
    const closingBalance = roundMoney(periodOpeningBalance + periodDebit - periodCredit);

    return {
      account,
      period: dateRange ?? {},
      generatedAt: new Date().toISOString(),
      openingBalance: roundMoney(account.openingBalance),
      openingBalanceSide: account.openingBalanceSide,
      periodOpeningBalance,
      totalDebit: periodDebit,
      totalCredit: periodCredit,
      closingBalance,
      closingBalanceSide:
        closingBalance > 0 ? 'DEBIT' : closingBalance < 0 ? 'CREDIT' : 'SETTLED',
      entries: periodEntries,
    };
  },
};
