// OutstandingCustomersPage.tsx
import { useState } from 'react';
import { Download } from 'lucide-react';
import { useOutstandingCustomers } from '@/features/outstanding/hooks/useOutstandingCustomers';
import { getOutstandingService } from '@/features/outstanding/services/outstanding.adapter';
import { triggerCsvDownload } from '@/features/outstanding/utils/outstanding.utils';
import { OutstandingFilters } from '@/features/outstanding/components/OutstandingFilters';
import { CustomerOutstandingTable } from '@/features/outstanding/components/OutstandingTable';
import type { OutstandingFilters as FilterState } from '@/features/outstanding/types/outstanding.types';

const INITIAL: FilterState = { companyId: 'ALL', customerId: 'ALL', ageingBucket: 'ALL', status: 'ALL', search: '' };

export function OutstandingCustomersPage() {
  const [filters, setFilters] = useState<FilterState>(INITIAL);
  const { data: rows = [], isLoading } = useOutstandingCustomers(filters);

  const handleExport = async () => {
    const report = await getOutstandingService().exportOutstandingReport('customers', filters);
    triggerCsvDownload(report.filename, report.csv);
  };

  return (
    <div className="space-y-5 text-left">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-lg font-bold text-slate-900">Customer-Wise Outstanding Dues</h1>
        <button
          type="button"
          onClick={() => void handleExport()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>
      <OutstandingFilters filters={filters} companies={[]} customers={[]} onChange={setFilters} onClear={() => setFilters(INITIAL)} />
      {isLoading ? <p className="text-xs text-slate-500">Loading...</p> : <CustomerOutstandingTable rows={rows} />}
    </div>
  );
}
