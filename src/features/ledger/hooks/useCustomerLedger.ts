import { useQuery } from '@tanstack/react-query';
import { ledgerKeys } from '@/features/ledger/constants/ledger.constants';
import { getLedgerService } from '@/features/ledger/services/ledger.adapter';
import type { LedgerFilterParams } from '@/features/ledger/types/ledger.types';

export function useCustomerLedger(
  customerCompanyAccountId: string | undefined,
  filters?: LedgerFilterParams
) {
  return useQuery({
    queryKey: ledgerKeys.customerLedger(
      customerCompanyAccountId ?? '',
      filters as Record<string, unknown> | undefined
    ),
    queryFn: () => getLedgerService().getCustomerLedger(customerCompanyAccountId!, filters),
    enabled: Boolean(customerCompanyAccountId),
  });
}
