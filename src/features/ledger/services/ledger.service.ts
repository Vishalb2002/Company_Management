import { apiClient } from '@/lib/axios';
import { LEDGER_ENDPOINTS } from '@/features/ledger/constants/ledger.constants';
import type {
  CreateLedgerAdjustmentPayload,
  CustomerStatementData,
  LedgerAccountRow,
  LedgerDateRange,
  LedgerFilterParams,
  LedgerServiceContract,
  LedgerSummary,
  LedgerTransaction,
  LedgerTransactionWithBalance,
  CustomerCompanyAccountSnapshot,
} from '@/features/ledger/types/ledger.types';

export const realLedgerService: LedgerServiceContract = {
  async getLedgerAccounts(filters?: LedgerFilterParams): Promise<LedgerAccountRow[]> {
    const { data } = await apiClient.get<LedgerAccountRow[]>(LEDGER_ENDPOINTS.accounts, {
      params: filters,
    });
    return Array.isArray(data) ? data : [];
  },

  async getCustomerLedger(
    customerCompanyAccountId: string,
    filters?: LedgerFilterParams
  ): Promise<{
    account: CustomerCompanyAccountSnapshot;
    summary: LedgerSummary;
    entries: LedgerTransactionWithBalance[];
  }> {
    const { data } = await apiClient.get(
      LEDGER_ENDPOINTS.customerLedger(customerCompanyAccountId),
      { params: filters }
    );
    return data;
  },

  async getLedgerSummary(customerCompanyAccountId: string): Promise<LedgerSummary> {
    const { data } = await apiClient.get<LedgerSummary>(
      LEDGER_ENDPOINTS.summary(customerCompanyAccountId)
    );
    return data;
  },

  async createLedgerAdjustment(payload: CreateLedgerAdjustmentPayload): Promise<LedgerTransaction> {
    const { data } = await apiClient.post<LedgerTransaction>(
      LEDGER_ENDPOINTS.adjustments,
      payload
    );
    return data;
  },

  async getCustomerStatement(
    customerCompanyAccountId: string,
    dateRange?: LedgerDateRange
  ): Promise<CustomerStatementData> {
    const { data } = await apiClient.get<CustomerStatementData>(
      LEDGER_ENDPOINTS.statement(customerCompanyAccountId),
      { params: dateRange }
    );
    return data;
  },
};
