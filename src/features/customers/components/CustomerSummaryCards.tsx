// src/features/customers/components/CustomerSummaryCards.tsx
import { Building2, IndianRupee, Scale, Wallet } from 'lucide-react';
import { DashboardStatCard } from '@/features/dashboard/components/DashboardStatCard';
import { formatCompactNumber, formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import type { CustomerConsolidatedOverview } from '@/features/customers/types/customer.types';

export function CustomerSummaryCards({
  overview,
}: {
  overview: CustomerConsolidatedOverview;
}) {
  return (
    <section aria-labelledby="consolidated-overview-heading" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="consolidated-overview-heading" className="text-sm font-semibold text-slate-900">
          Consolidated Overview (Cross-Company Summary)
        </h2>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] text-slate-500">
          Display-only summary · Ledgers remain separate per company
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Associated Companies"
          value={formatCompactNumber(overview.associatedCompanyCount)}
          icon={Building2}
          accentClassName="bg-indigo-50 text-indigo-600"
          comparisonText={`${overview.activeAssociationCount} active company accounts`}
        />
        <DashboardStatCard
          label="Combined Opening Balances"
          value={formatCurrency(overview.totalOpeningBalance, 'INR')}
          icon={Wallet}
          accentClassName="bg-sky-50 text-sky-600"
          comparisonText="Cross-company overview"
        />
        <DashboardStatCard
          label="Consolidated Outstanding"
          value={formatCurrency(overview.consolidatedOutstanding, 'INR')}
          icon={IndianRupee}
          accentClassName="bg-rose-50 text-rose-600"
          comparisonText="Cross-company overview"
        />
        <DashboardStatCard
          label="Combined Credit Limit"
          value={formatCurrency(overview.totalCreditLimit, 'INR')}
          icon={Scale}
          accentClassName="bg-emerald-50 text-emerald-600"
          comparisonText="Cross-company overview"
        />
      </div>
    </section>
  );
}