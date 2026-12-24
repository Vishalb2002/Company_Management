export type CompanyStatus = 'ACTIVE' | 'INACTIVE';

export type GstRegistrationType =
  | 'REGULAR'
  | 'COMPOSITION'
  | 'UNREGISTERED'
  | 'SEZ_DEVELOPER'
  | 'INPUT_SERVICE_DISTRIBUTOR';

export type InvoiceNumberingPreference =
  | 'YEARLY_RESET'
  | 'CONTINUOUS'
  | 'MONTHLY_RESET';

export interface CompanyContactInfo {
  primaryContactPerson: string;
  mobileNumber: string;
  email: string;
  alternateContactNumber?: string;
  website?: string;
}

export interface CompanyAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface CompanyGstConfig {
  gstRegistered: boolean;
  gstin?: string;
  gstRegistrationType: GstRegistrationType;
  stateOfRegistration: string;
  defaultGstInvoicePreference: boolean;
}

export interface CompanySettingsConfig {
  status: CompanyStatus;
  financialYearStart: string; // e.g., '04-01' (MM-DD) or ISO date
  defaultCurrency: string; // e.g., 'INR'
  invoicePrefix?: string;
  invoiceNumberingPreference: InvoiceNumberingPreference;
}

export interface CompanyRecord {
  gstRegistration: any;
  companyId: string; // Permanent unique internal ID
  companyCode: string; // Unique code, immutable after creation
  companyName: string;
  legalBusinessName: string;
  businessType: string;
  businessDescription?: string;
  logoUrl?: string;
  contact: CompanyContactInfo;
  address: CompanyAddress;
  gst: CompanyGstConfig;
  settings: CompanySettingsConfig;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface CreateCompanyPayload {
  companyName: string;
  companyCode: string;
  legalBusinessName: string;
  businessType: string;
  businessDescription?: string;
  logoUrl?: string;
  contact: CompanyContactInfo;
  address: CompanyAddress;
  gst: CompanyGstConfig;
  settings: CompanySettingsConfig;
}

export interface UpdateCompanyPayload {
  // companyId and companyCode are intentionally excluded to enforce immutability after creation
  companyName: string;
  legalBusinessName: string;
  businessType: string;
  businessDescription?: string;
  logoUrl?: string;
  contact: CompanyContactInfo;
  address: CompanyAddress;
  gst: CompanyGstConfig;
  settings: Omit<CompanySettingsConfig, 'status'>;
}

export interface UpdateCompanyStatusPayload {
  companyId: string;
  status: CompanyStatus;
}

export interface CompanyServiceContract {
  getCompanies(): Promise<CompanyRecord[]>;
  getCompanyById(companyId: string): Promise<CompanyRecord>;
  createCompany(payload: CreateCompanyPayload): Promise<CompanyRecord>;
  updateCompany(companyId: string, payload: UpdateCompanyPayload): Promise<CompanyRecord>;
  updateCompanyStatus(payload: UpdateCompanyStatusPayload): Promise<CompanyRecord>;
}