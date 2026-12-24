import { useState } from 'react';
import {
  Building2,
  ClockAlert,
  FileText,
  IndianRupee,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats';
import { useCompanyOverview } from '@/features/dashboard/hooks/useCompanyOverview';
import { useRecentInvoices } from '@/features/dashboard/hooks/useRecentInvoices';
import { useRecentPayments } from '@/features/dashboard/hooks/useRecentPayments';
import { useOutstandingDues } from '@/features/dashboard/hooks/useOutstandingDues';
import { formatCompactNumber, formatCurrency } from '@/features/dashboard/utils/dashboard.utils';
import { DashboardStatCard } from '@/features/dashboard/components/DashboardStatCard';
import { DashboardSectionError } from '@/features/dashboard/components/DashboardSectionState';
import { CompanyOverviewTable } from '@/features/dashboard/components/CompanyOverviewTable';
import { RecentInvoicesTable } from '@/features/dashboard/components/RecentInvoicesTable';
import { RecentPaymentsTable } from '@/features/dashboard/components/RecentPaymentsTable';
import { OutstandingDuesTable } from '@/features/dashboard/components/OutstandingDuesTable';
import type { CompanyOverviewItem } from '@/features/dashboard/types/dashboard.types';

export function DashboardPage() {
  const [selectedCompany, setSelectedCompany] = useState<CompanyOverviewItem | null>(null);

  const statsQuery = useDashboardStats();
  const companiesQuery = useCompanyOverview();
  const invoicesQuery = useRecentInvoices();
  const paymentsQuery = useRecentPayments();
  const duesQuery = useOutstandingDues();

  const stats = statsQuery.data;
  const currencyCode = stats?.currencyCode ?? 'INR';

  return (
    <div className="space-y-6">
      {/* A. Summary Statistics */}
      <section aria-labelledby="summary-stats-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="summary-stats-heading" className="text-sm font-semibold text-slate-700">
            Consolidated Business Summary
          </h2>
        </div>

        {statsQuery.error ? (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <DashboardSectionError error={statsQuery.error} onRetry={() => statsQuery.refetch()} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <DashboardStatCard
              label="Total Companies"
              value={stats ? formatCompactNumber(stats.totalCompanies) : '0'}
              icon={Building2}
              accentClassName="bg-indigo-50 text-indigo-600"
              isLoading={statsQuery.isLoading}
            />
            <DashboardStatCard
              label="Total Customers"
              value={stats ? formatCompactNumber(stats.totalCustomers) : '0'}
              icon={Users}
              accentClassName="bg-sky-50 text-sky-600"
              isLoading={statsQuery.isLoading}
            />
            <DashboardStatCard
              label="Total Invoices"
              value={stats ? formatCompactNumber(stats.totalInvoices) : '0'}
              icon={FileText}
              accentClassName="bg-violet-50 text-violet-600"
              isLoading={statsQuery.isLoading}
            />
            <DashboardStatCard
              label="Total Revenue"
              value={stats ? formatCurrency(stats.totalRevenue, currencyCode) : '₹0'}
              icon={IndianRupee}
              accentClassName="bg-emerald-50 text-emerald-600"
              isLoading={statsQuery.isLoading}
            />
            <DashboardStatCard
              label="Total Payments Received"
              value={stats ? formatCurrency(stats.totalPaymentsReceived, currencyCode) : '₹0'}
              icon={Wallet}
              accentClassName="bg-teal-50 text-teal-600"
              isLoading={statsQuery.isLoading}
            />
            <DashboardStatCard
              label="Total Outstanding Dues"
              value={stats ? formatCurrency(stats.totalOutstandingDues, currencyCode) : '₹0'}
              icon={ClockAlert}
              accentClassName="bg-rose-50 text-rose-600"
              isLoading={statsQuery.isLoading}
            />
          </div>
        )}
      </section>

      {/* Selected Company Quick Summary Drawer/Banner */}
      {selectedCompany && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/70 px-5 py-4 text-left">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-700">
                {selectedCompany.companyCode}
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {selectedCompany.companyName}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Customers: <strong>{selectedCompany.totalCustomers}</strong> &middot; Invoices:{' '}
              <strong>{selectedCompany.totalInvoices}</strong> &middot; Revenue:{' '}
              <strong>{formatCurrency(selectedCompany.totalRevenue, currencyCode)}</strong> &middot;
              Outstanding:{' '}
              <strong className="text-rose-700">
                {formatCurrency(selectedCompany.outstandingAmount, currencyCode)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCompany(null)}
            aria-label="Close company quick view"
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      )}

      {/* B. Company Overview */}
      <CompanyOverviewTable
        companies={companiesQuery.data ?? []}
        isLoading={companiesQuery.isLoading}
        error={companiesQuery.error}
        onRetry={() => companiesQuery.refetch()}
        onSelectCompany={(company) => setSelectedCompany(company)}
        currencyCode={currencyCode}
      />

      {/* C & D. Recent Invoices + Recent Payments */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecentInvoicesTable
          invoices={invoicesQuery.data ?? []}
          isLoading={invoicesQuery.isLoading}
          error={invoicesQuery.error}
          onRetry={() => invoicesQuery.refetch()}
          currencyCode={currencyCode}
        />

        <RecentPaymentsTable
          payments={paymentsQuery.data ?? []}
          isLoading={paymentsQuery.isLoading}
          error={paymentsQuery.error}
          onRetry={() => paymentsQuery.refetch()}
          currencyCode={currencyCode}
        />
      </div>

      {/* E. Outstanding Dues */}
      <OutstandingDuesTable
        dues={duesQuery.data ?? []}
        isLoading={duesQuery.isLoading}
        error={duesQuery.error}
        onRetry={() => duesQuery.refetch()}
        currencyCode={currencyCode}
      />
    </div>
  );
}