import { appConfig } from '@/app/config/app.config';
import { mockLedgerService } from '@/features/ledger/services/ledger.mock';
import { realLedgerService } from '@/features/ledger/services/ledger.service';
import type { LedgerServiceContract } from '@/features/ledger/types/ledger.types';

export function getLedgerService(): LedgerServiceContract {
  return appConfig.apiMode === 'api' ? realLedgerService : mockLedgerService;
}
