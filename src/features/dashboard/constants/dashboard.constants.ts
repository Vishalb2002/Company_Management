import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  Building2,
  ClockAlert,
  CreditCard,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react';

export interface DashboardNavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  implemented: boolean;
  description: string;
}

export const DASHBOARD_ROUTES = {
  root: '/dashboard',
  companies: '/dashboard/companies',
  customers: '/dashboard/customers',
  invoices: '/dashboard/invoices',
  payments: '/dashboard/payments',
  ledger: '/dashboard/ledger',
  outstandingDues: '/dashboard/outstanding-dues',
  reports: '/dashboard/reports',
  settings: '/dashboard/settings',
} as const;

export const DASHBOARD_NAV_ITEMS: readonly DashboardNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: DASHBOARD_ROUTES.root,
    icon: LayoutDashboard,
    implemented: true,
    description: 'Centralized multi-company overview and operational metrics.',
  },
  {
    id: 'companies',
    label: 'Company Management',
    path: DASHBOARD_ROUTES.companies,
    icon: Building2,
    implemented: false,
    description: 'Manage registered business entities, codes, and tax profiles.',
  },
  {
    id: 'customers',
    label: 'Customer Management',
    path: DASHBOARD_ROUTES.customers,
    icon: Users,
    implemented: false,
    description: 'Maintain company-scoped customer directories and billing contacts.',
  },
  {
    id: 'invoices',
    label: 'Billing & Invoices',
    path: DASHBOARD_ROUTES.invoices,
    icon: FileText,
    implemented: false,
    description: 'Create, issue, and track company-specific customer invoices.',
  },
  {
    id: 'payments',
    label: 'Payments',
    path: DASHBOARD_ROUTES.payments,
    icon: CreditCard,
    implemented: false,
    description: 'Record incoming receipts mapped to individual companies and invoices.',
  },
  {
    id: 'ledger',
    label: 'Ledger',
    path: DASHBOARD_ROUTES.ledger,
    icon: BookOpen,
    implemented: false,
    description: 'Inspect company-wise debit/credit entries and account statements.',
  },
  {
    id: 'outstanding-dues',
    label: 'Outstanding Dues',
    path: DASHBOARD_ROUTES.outstandingDues,
    icon: ClockAlert,
    implemented: false,
    description: 'Monitor overdue balances and aging schedules per company.',
  },
  {
    id: 'reports',
    label: 'Reports',
    path: DASHBOARD_ROUTES.reports,
    icon: BarChart3,
    implemented: false,
    description: 'Consolidated and entity-level revenue and collection summaries.',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: DASHBOARD_ROUTES.settings,
    icon: Settings,
    implemented: false,
    description: 'Configure workspace preferences, roles, and fiscal defaults.',
  },
] as const;

/**
 * Planned backend endpoints (subject to backend contract verification before enabling VITE_API_MODE=api).
 */
export const DASHBOARD_ENDPOINTS = {
  stats: '/dashboard/stats',
  companyOverview: '/dashboard/companies',
  recentInvoices: '/dashboard/recent-invoices',
  recentPayments: '/dashboard/recent-payments',
  outstandingDues: '/dashboard/outstanding-dues',
} as const;

export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  companyOverview: () => [...dashboardKeys.all, 'company-overview'] as const,
  recentInvoices: () => [...dashboardKeys.all, 'recent-invoices'] as const,
  recentPayments: () => [...dashboardKeys.all, 'recent-payments'] as const,
  outstandingDues: () => [...dashboardKeys.all, 'outstanding-dues'] as const,
};