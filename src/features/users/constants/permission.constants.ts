import type { PermissionKey, StaffRole } from '@/features/users/types/permission.types';

export const ALL_PERMISSIONS: ReadonlyArray<PermissionKey> = [
  'dashboard.view',
  'companies.view',
  'companies.create',
  'companies.edit',
  'companies.deactivate',
  'customers.view',
  'customers.create',
  'customers.edit',
  'customers.manageAssociations',
  'invoices.view',
  'invoices.create',
  'invoices.editDraft',
  'invoices.issue',
  'invoices.cancel',
  'payments.view',
  'payments.create',
  'payments.reverse',
  'payments.viewReceipts',
  'ledger.view',
  'ledger.createAdjustment',
  'ledger.viewStatements',
  'outstanding.view',
  'outstanding.export',
  'reports.view',
  'reports.export',
  'users.view',
  'users.create',
  'users.edit',
  'users.deactivate',
  'users.managePermissions',
];

export const PERMISSION_GROUPS: ReadonlyArray<{
  group: string;
  items: ReadonlyArray<{ key: PermissionKey; label: string }>;
}> = [
  {
    group: 'Dashboard',
    items: [{ key: 'dashboard.view', label: 'View Dashboard' }],
  },
  {
    group: 'Companies',
    items: [
      { key: 'companies.view', label: 'View Companies' },
      { key: 'companies.create', label: 'Create Companies' },
      { key: 'companies.edit', label: 'Edit Companies' },
      { key: 'companies.deactivate', label: 'Deactivate Companies' },
    ],
  },
  {
    group: 'Customers',
    items: [
      { key: 'customers.view', label: 'View Customers' },
      { key: 'customers.create', label: 'Create Customers' },
      { key: 'customers.edit', label: 'Edit Customers' },
      { key: 'customers.manageAssociations', label: 'Manage Company Associations' },
    ],
  },
  {
    group: 'Invoices',
    items: [
      { key: 'invoices.view', label: 'View Invoices' },
      { key: 'invoices.create', label: 'Create Invoices' },
      { key: 'invoices.editDraft', label: 'Edit Draft Invoices' },
      { key: 'invoices.issue', label: 'Issue Invoices' },
      { key: 'invoices.cancel', label: 'Cancel Invoices' },
    ],
  },
  {
    group: 'Payments',
    items: [
      { key: 'payments.view', label: 'View Payments' },
      { key: 'payments.create', label: 'Record Payments' },
      { key: 'payments.reverse', label: 'Reverse Payments' },
      { key: 'payments.viewReceipts', label: 'View Receipts' },
    ],
  },
  {
    group: 'Ledger',
    items: [
      { key: 'ledger.view', label: 'View Customer Ledger' },
      { key: 'ledger.createAdjustment', label: 'Create Adjustments' },
      { key: 'ledger.viewStatements', label: 'View Statements' },
    ],
  },
  {
    group: 'Outstanding Dues',
    items: [
      { key: 'outstanding.view', label: 'View Outstanding Dues' },
      { key: 'outstanding.export', label: 'Export Outstanding Dues' },
    ],
  },
  {
    group: 'Reports & Analytics',
    items: [
      { key: 'reports.view', label: 'View Reports' },
      { key: 'reports.export', label: 'Export Reports' },
    ],
  },
  {
    group: 'Staff & RBAC',
    items: [
      { key: 'users.view', label: 'View Staff' },
      { key: 'users.create', label: 'Create Staff' },
      { key: 'users.edit', label: 'Edit Staff' },
      { key: 'users.deactivate', label: 'Activate / Deactivate Staff' },
      { key: 'users.managePermissions', label: 'Manage Permissions' },
    ],
  },
];

export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, ReadonlyArray<PermissionKey>> = {
  SUPER_ADMIN: [...ALL_PERMISSIONS],
  ADMIN: [
    'dashboard.view',
    'companies.view',
    'companies.edit',
    'customers.view',
    'customers.create',
    'customers.edit',
    'customers.manageAssociations',
    'invoices.view',
    'invoices.create',
    'invoices.editDraft',
    'invoices.issue',
    'invoices.cancel',
    'payments.view',
    'payments.create',
    'payments.reverse',
    'payments.viewReceipts',
    'ledger.view',
    'ledger.createAdjustment',
    'ledger.viewStatements',
    'outstanding.view',
    'outstanding.export',
    'reports.view',
    'reports.export',
  ],
  ACCOUNTANT: [
    'dashboard.view',
    'companies.view',
    'customers.view',
    'invoices.view',
    'invoices.create',
    'invoices.editDraft',
    'invoices.issue',
    'payments.view',
    'payments.create',
    'payments.viewReceipts',
    'ledger.view',
    'ledger.viewStatements',
    'outstanding.view',
    'outstanding.export',
    'reports.view',
    'reports.export',
  ],
  BILLING_STAFF: [
    'dashboard.view',
    'companies.view',
    'customers.view',
    'invoices.view',
    'invoices.create',
    'invoices.editDraft',
  ],
  PAYMENT_STAFF: [
    'dashboard.view',
    'companies.view',
    'customers.view',
    'invoices.view',
    'payments.view',
    'payments.create',
    'payments.viewReceipts',
  ],
  VIEWER: [
    'dashboard.view',
    'companies.view',
    'customers.view',
    'invoices.view',
    'payments.view',
    'payments.viewReceipts',
    'ledger.view',
    'ledger.viewStatements',
    'outstanding.view',
    'reports.view',
  ],
};

export const ROLE_META: ReadonlyArray<{
  role: StaffRole;
  label: string;
  description: string;
  allowsAllCompaniesToggle: boolean;
}> = [
  {
    role: 'SUPER_ADMIN',
    label: 'Super Admin',
    description: 'Full access to all companies, staff RBAC, settings, financials, and reports.',
    allowsAllCompaniesToggle: true,
  },
  {
    role: 'ADMIN',
    label: 'Admin',
    description: 'Manages customers, invoices, payments, ledgers, dues, and reports for assigned companies.',
    allowsAllCompaniesToggle: true,
  },
  {
    role: 'ACCOUNTANT',
    label: 'Accountant',
    description: 'Creates/issues invoices, records payments, views ledgers/dues and financial reports.',
    allowsAllCompaniesToggle: false,
  },
  {
    role: 'BILLING_STAFF',
    label: 'Billing Staff',
    description: 'Views assigned companies/customers and creates/edits draft invoices.',
    allowsAllCompaniesToggle: false,
  },
  {
    role: 'PAYMENT_STAFF',
    label: 'Payment Staff',
    description: 'Views assigned companies/customers/invoices, records payments, and views receipts.',
    allowsAllCompaniesToggle: false,
  },
  {
    role: 'VIEWER',
    label: 'Viewer',
    description: 'Read-only access to explicitly permitted modules; cannot create or mutate records.',
    allowsAllCompaniesToggle: false,
  },
];
