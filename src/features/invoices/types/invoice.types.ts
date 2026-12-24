import type { CustomerAddress } from '@/features/customers/types/customer.types';

export type InvoiceType = 'GST' | 'NON_GST';

export type DiscountType = 'PERCENTAGE' | 'FIXED';

export type InvoiceLifecycleStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export interface InvoiceLineItemInput {
  id: string;
  description: string;
  hsnSacCode?: string;
  quantity: number;
  unit: string;
  rate: number;
  discountType: DiscountType;
  discountValue: number;
  taxRate: number; // Percentage e.g., 18 for 18% (ignored for NON_GST invoices)
}

export interface CalculatedLineItem extends InvoiceLineItemInput {
  grossAmount: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  lineTotal: number;
}

export interface InvoiceTotalsSummary {
  subtotal: number; // Sum of gross amounts
  totalDiscount: number;
  totalTaxableValue: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalTax: number; // 0 for NON_GST
  grandTotal: number;
}

export interface InvoiceCustomerSnapshot {
  customerId: string;
  customerCode: string; // Global ID e.g., CUST-00001
  companyCustomerCode: string; // Company-scoped ID e.g., CMP-APX01-CUST-001
  customerName: string;
  mobile: string;
  email?: string;
  gstin?: string;
  billingAddress: CustomerAddress;
  shippingAddress: CustomerAddress;
}

export interface InvoiceCompanySnapshot {
  companyId: string;
  companyCode: string;
  companyName: string;
  address: CustomerAddress;
  contactPhone: string;
  contactEmail: string;
  gstRegistered: boolean;
  gstin?: string;
  stateOfRegistration: string;
  defaultCurrency: string;
  invoicePrefix?: string;
}

export interface InvoiceRecord {
  grandTotal: number;
  id: string;
  invoiceNumber: string; // Unique within companyId
  companyId: string; // Immutable after issue
  companySnapshot: InvoiceCompanySnapshot;
  customerId: string;
  customerSnapshot: InvoiceCustomerSnapshot;
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  invoiceType: InvoiceType;
  placeOfSupply: string; // State name
  referenceNumber?: string;
  purchaseOrderNumber?: string;
  notes?: string;
  termsAndConditions?: string;
  items: CalculatedLineItem[];
  totals: InvoiceTotalsSummary;
  /**
   * Demo payment summary only (not a verified payment transaction).
   */
  demoPaidAmount: number;
  /**
   * Base status before derived OVERDUE check ('DRAFT' | 'ISSUED' | 'CANCELLED').
   */
  recordStatus: 'DRAFT' | 'ISSUED' | 'CANCELLED';
  cancelledReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceListItem extends InvoiceRecord {
  currency: string;
  paidAmount: any;
  balanceDue: number;
  effectiveStatus: InvoiceLifecycleStatus;
}

export interface CreateInvoicePayload {
  companyId: string;
  customerId: string;
  invoiceDate: string;
  dueDate: string;
  invoiceType: InvoiceType;
  placeOfSupply: string;
  referenceNumber?: string;
  purchaseOrderNumber?: string;
  notes?: string;
  termsAndConditions?: string;
  items: InvoiceLineItemInput[];
  saveAs: 'DRAFT' | 'ISSUED';
}

export interface UpdateDraftInvoicePayload {
  customerId: string;
  invoiceDate: string;
  dueDate: string;
  invoiceType: InvoiceType;
  placeOfSupply: string;
  referenceNumber?: string;
  purchaseOrderNumber?: string;
  notes?: string;
  termsAndConditions?: string;
  items: InvoiceLineItemInput[];
  saveAs: 'DRAFT' | 'ISSUED';
}

export interface InvoiceServiceContract {
  updatePaymentSummary(invoiceId: string, arg1: { paidAmount: number; balanceDue: number; effectiveStatus: "ISSUED" | "PARTIALLY_PAID" | "PAID" | "OVERDUE"; }): unknown;
  getInvoices(): Promise<InvoiceListItem[]>;
  getInvoiceById(invoiceId: string): Promise<InvoiceListItem>;
  previewNextInvoiceNumber(companyId: string, invoiceDate?: string): Promise<string>;
  createInvoice(payload: CreateInvoicePayload): Promise<InvoiceListItem>;
  updateDraftInvoice(
    invoiceId: string,
    payload: UpdateDraftInvoicePayload
  ): Promise<InvoiceListItem>;
  cancelInvoice(invoiceId: string, reason?: string): Promise<InvoiceListItem>;
}

export type InvoiceStatus = InvoiceLifecycleStatus;

export interface InvoiceSimulatedPayment {
  simulatedPaidAmount?: number;
}

export interface Invoice extends InvoiceRecord {
  status: InvoiceStatus;
  simulatedPayment?: InvoiceSimulatedPayment;
}
