import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ledgerKeys } from '@/features/ledger/constants/ledger.constants';
import { getLedgerService } from '@/features/ledger/services/ledger.adapter';
import type {
  CreateLedgerAdjustmentPayload,
  LedgerDateRange,
  LedgerFilterParams,
} from '@/features/ledger/types/ledger.types';

export function useLedgerAccounts(filters?: LedgerFilterParams) {
  return useQuery({
    queryKey: ledgerKeys.accounts(filters as Record<string, unknown> | undefined),
    queryFn: () => getLedgerService().getLedgerAccounts(filters),
  });
}

export function useLedgerSummary(customerCompanyAccountId: string | undefined) {
  return useQuery({
    queryKey: ledgerKeys.summary(customerCompanyAccountId ?? ''),
    queryFn: () => getLedgerService().getLedgerSummary(customerCompanyAccountId!),
    enabled: Boolean(customerCompanyAccountId),
  });
}

export function useCustomerStatement(
  customerCompanyAccountId: string | undefined,
  dateRange?: LedgerDateRange
) {
  return useQuery({
    queryKey: ledgerKeys.statement(
      customerCompanyAccountId ?? '',
      dateRange as Record<string, unknown> | undefined
    ),
    queryFn: () => getLedgerService().getCustomerStatement(customerCompanyAccountId!, dateRange),
    enabled: Boolean(customerCompanyAccountId),
  });
}

export function useCreateLedgerAdjustment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLedgerAdjustmentPayload) =>
      getLedgerService().createLedgerAdjustment(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ledgerKeys.all });
      queryClient.invalidateQueries({
        queryKey: ledgerKeys.customerLedger(created.customerCompanyAccountId),
      });
    },
  });
}
