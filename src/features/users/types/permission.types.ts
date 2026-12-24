export type PermissionKey =
  | 'dashboard.view'
  | 'companies.view'
  | 'companies.create'
  | 'companies.edit'
  | 'companies.deactivate'
  | 'customers.view'
  | 'customers.create'
  | 'customers.edit'
  | 'customers.manageAssociations'
  | 'invoices.view'
  | 'invoices.create'
  | 'invoices.editDraft'
  | 'invoices.issue'
  | 'invoices.cancel'
  | 'payments.view'
  | 'payments.create'
  | 'payments.reverse'
  | 'payments.viewReceipts'
  | 'ledger.view'
  | 'ledger.createAdjustment'
  | 'ledger.viewStatements'
  | 'outstanding.view'
  | 'outstanding.export'
  | 'reports.view'
  | 'reports.export'
  | 'users.view'
  | 'users.create'
  | 'users.edit'
  | 'users.deactivate'
  | 'users.managePermissions';

export type StaffRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'BILLING_STAFF'
  | 'PAYMENT_STAFF'
  | 'VIEWER';

export type StaffAccountStatus = 'ACTIVE' | 'INACTIVE' | 'INVITATION_PENDING';

export interface PermissionSubject {
  id: string;
  role: StaffRole;
  status: StaffAccountStatus;
  hasAllCompaniesAccess: boolean;
  assignedCompanyIds: string[];
  permissions: PermissionKey[];
}
