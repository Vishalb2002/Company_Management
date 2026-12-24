export type CustomerType = 'INDIVIDUAL' | 'BUSINESS';

export type GlobalCustomerStatus = 'ACTIVE' | 'INACTIVE';

export type CompanyAccountStatus = 'ACTIVE' | 'INACTIVE';

export type PaymentTermsOption =
  | 'NET_15'
  | 'NET_30'
  | 'NET_45'
  | 'NET_60'
  | 'DUE_ON_RECEIPT';

export interface CustomerAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface GlobalCustomer {
  id: string;
  customerCode: string; // Permanent global ID, e.g., CUST-00001
  fullName: string;
  email?: string;
  mobile: string;
  alternateMobile?: string;
  customerType: CustomerType;
  billingAddress: CustomerAddress;
  shippingAddress: CustomerAddress;
  shippingSameAsBilling: boolean;
  notes?: string;
  globalStatus: GlobalCustomerStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface CustomerCompanyAccount {
  id: string;
  customerId: string; // References GlobalCustomer.id
  companyId: string; // References CompanyRecord.companyId
  companyCustomerCode: string; // Company-scoped ID, e.g., CMP-APX01-CUST-001
  accountStatus: CompanyAccountStatus;
  openingBalance: number;
  creditLimit: number;
  paymentTerms: PaymentTermsOption;
  // Display-only mock receivable figure per company association (never shared across companies)
  outstandingAmount: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface EnrichedCompanyAssociation extends CustomerCompanyAccount {
  companyName: string;
  companyCode: string;
  companyActive: boolean;
}

export interface CustomerListItem extends GlobalCustomer {
  phone?: any;
  associatedCompanies: Array<{
    associationId: string;
    companyId: string;
    companyName: string;
    companyCode: string;
    companyCustomerCode: string;
    accountStatus: CompanyAccountStatus;
    outstandingAmount: number;
  }>;
  consolidatedOutstanding: number; // Display-only cross-company summary
}

export interface CustomerConsolidatedOverview {
  associatedCompanyCount: number;
  activeAssociationCount: number;
  totalOpeningBalance: number;
  consolidatedOutstanding: number; // Display-only summary, not a shared ledger
  totalCreditLimit: number;
}

export interface CustomerDetailPayload {
  customer: GlobalCustomer;
  associations: EnrichedCompanyAssociation[];
  consolidated: CustomerConsolidatedOverview;
}

export interface InitialCompanyAssignmentInput {
  companyId: string;
  companyCustomerCode: string;
  accountStatus: CompanyAccountStatus;
  openingBalance: number;
  creditLimit: number;
  paymentTerms: PaymentTermsOption;
}


export interface CreateCustomerPayload {
  fullName: string;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  customerType: CustomerType;
  billingAddress: CustomerAddress;
  shippingAddress: CustomerAddress;
  shippingSameAsBilling: boolean;
  notes?: string;
  globalStatus: GlobalCustomerStatus;
  companyAssignments: InitialCompanyAssignmentInput[];
}

export interface UpdateCustomerPayload {
  fullName: string;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  customerType: CustomerType;
  billingAddress: CustomerAddress;
  shippingAddress: CustomerAddress;
  shippingSameAsBilling: boolean;
  notes?: string;
  globalStatus: GlobalCustomerStatus;
}

export interface AddCompanyAssociationPayload {
  customerId: string;
  companyId: string;
  companyCustomerCode?: string;
  accountStatus: CompanyAccountStatus;
  openingBalance: number;
  creditLimit: number;
  paymentTerms: PaymentTermsOption;
}

export interface UpdateCompanyAssociationPayload {
  associationId: string;
  accountStatus: CompanyAccountStatus;
  openingBalance: number;
  creditLimit: number;
  paymentTerms: PaymentTermsOption;
}

export interface CustomerServiceContract {
  getCustomers(): Promise<CustomerListItem[]>;
  getCustomerById(customerId: string): Promise<CustomerDetailPayload>;
  createCustomer(payload: CreateCustomerPayload): Promise<CustomerDetailPayload>;
  updateCustomer(customerId: string, payload: UpdateCustomerPayload): Promise<CustomerDetailPayload>;
  addCompanyAssociation(payload: AddCompanyAssociationPayload): Promise<EnrichedCompanyAssociation>;
  updateCompanyAssociation(
    payload: UpdateCompanyAssociationPayload
  ): Promise<EnrichedCompanyAssociation>;
  removeCompanyAssociation(associationId: string): Promise<void>;
}