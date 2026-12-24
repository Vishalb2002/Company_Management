import { AppApiError } from '@/lib/api-error';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import { getCustomerService } from '@/features/customers/services/customer.adapter';
import {
  calculateInvoiceBreakdown,
  deriveInvoiceLifecycleStatus,
  formatInvoiceNumber,
} from '@/features/invoices/utils/invoice.calculations';
import { DEFAULT_TERMS_AND_CONDITIONS } from '@/features/invoices/constants/invoice.constants';
import type {
  CreateInvoicePayload,
  InvoiceCompanySnapshot,
  InvoiceCustomerSnapshot,
  InvoiceListItem,
  InvoiceRecord,
  InvoiceServiceContract,
  UpdateDraftInvoicePayload,
} from '@/features/invoices/types/invoice.types';

const STORAGE_KEY = 'ca_prototype_invoices_v1';

interface PersistedInvoiceState {
  sequenceByCompanyId: Record<string, number>;
  invoices: InvoiceRecord[];
}

function delay(ms = 220): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildSeedInvoices(): PersistedInvoiceState {
  const i1 = calculateInvoiceBreakdown({
    items: [
      {
        id: 'li_1',
        description: 'Industrial SS Fasteners & Bolts (Batch A)',
        hsnSacCode: '7318',
        quantity: 100,
        unit: 'Box',
        rate: 1200,
        discountType: 'PERCENTAGE',
        discountValue: 5,
        taxRate: 18,
      },
    ],
    invoiceType: 'GST',
    companyStateOfRegistration: 'Punjab',
    placeOfSupply: 'Punjab',
  });

  const i2 = calculateInvoiceBreakdown({
    items: [
      {
        id: 'li_2',
        description: 'Cold-Chain Freight Dispatch (Jalandhar to Chandigarh)',
        hsnSacCode: '9965',
        quantity: 4,
        unit: 'Day',
        rate: 22000,
        discountType: 'FIXED',
        discountValue: 0,
        taxRate: 12,
      },
    ],
    invoiceType: 'GST',
    companyStateOfRegistration: 'Chandigarh',
    placeOfSupply: 'Punjab',
  });

  const i3 = calculateInvoiceBreakdown({
    items: [
      {
        id: 'li_3',
        description: 'Monthly Bookkeeping & Compliance Retainer',
        quantity: 1,
        unit: 'Month',
        rate: 18500,
        discountType: 'FIXED',
        discountValue: 0,
        taxRate: 0,
      },
    ],
    invoiceType: 'NON_GST',
    companyStateOfRegistration: 'Punjab',
    placeOfSupply: 'Punjab',
  });

  const i4 = calculateInvoiceBreakdown({
    items: [
      {
        id: 'li_4',
        description: 'Heavy Flange Couplings',
        hsnSacCode: '7307',
        quantity: 20,
        unit: 'Set',
        rate: 4500,
        discountType: 'FIXED',
        discountValue: 2000,
        taxRate: 18,
      },
    ],
    invoiceType: 'GST',
    companyStateOfRegistration: 'Punjab',
    placeOfSupply: 'Punjab',
  });

  const makeCompanySnap = (
    companyId: string,
    companyCode: string,
    companyName: string,
    state: string,
    gstRegistered: boolean,
    gstin?: string,
    prefix?: string
  ): InvoiceCompanySnapshot => ({
    companyId,
    companyCode,
    companyName,
    address: {
      addressLine1: 'Industrial Estate',
      city: state,
      district: state,
      state,
      pinCode: '144001',
      country: 'India',
    },
    contactPhone: '+919814011223',
    contactEmail: `accounts@${companyCode.toLowerCase()}.demo`,
    gstRegistered,
    gstin,
    stateOfRegistration: state,
    defaultCurrency: 'INR',
    invoicePrefix: prefix,
  });

  const makeCustomerSnap = (
    customerId: string,
    customerCode: string,
    companyCustomerCode: string,
    customerName: string,
    mobile: string,
    state: string
  ): InvoiceCustomerSnapshot => ({
    customerId,
    customerCode,
    companyCustomerCode,
    customerName,
    mobile,
    email: `${customerCode.toLowerCase()}@example.com`,
    billingAddress: {
      addressLine1: 'Main Market',
      city: state,
      district: state,
      state,
      pinCode: '144001',
      country: 'India',
    },
    shippingAddress: {
      addressLine1: 'Main Market',
      city: state,
      district: state,
      state,
      pinCode: '144001',
      country: 'India',
    },
  });

  const seedRecords: InvoiceRecord[] = [
    {
      id: 'inv_001',
      invoiceNumber: 'APX-2026-0001',
      companyId: 'cmp_01',
      companySnapshot: makeCompanySnap(
        'cmp_01',
        'CMP-APX01',
        'Apex Industrial Supplies',
        'Punjab',
        true,
        '03AABCA4821K1Z8',
        'APX'
      ),
      customerId: 'gcust_01',
      customerSnapshot: makeCustomerSnap(
        'gcust_01',
        'CUST-00001',
        'CMP-APX01-CUST-001',
        'Harpreet Singh Gill',
        '+919814210001',
        'Punjab'
      ),
      invoiceDate: '2026-11-10',
      dueDate: '2026-12-10',
      invoiceType: 'GST',
      placeOfSupply: 'Punjab',
      referenceNumber: 'REF-101',
      purchaseOrderNumber: 'PO-7781',
      notes: 'Deliver to loading bay 2.',
      termsAndConditions: DEFAULT_TERMS_AND_CONDITIONS,
      items: i1.lineItems,
      totals: i1.totals,
      demoPaidAmount: i1.totals.grandTotal,
      recordStatus: 'ISSUED',
      createdAt: '2026-11-10T10:00:00.000Z',
      updatedAt: '2026-11-10T10:00:00.000Z',
      grandTotal: 0
    },
    {
      id: 'inv_002',
      invoiceNumber: 'NST-2026-0001',
      companyId: 'cmp_02',
      companySnapshot: makeCompanySnap(
        'cmp_02',
        'CMP-NST02',
        'Northstar Logistics',
        'Chandigarh',
        true,
        '04AAKFN7712M1Z2',
        'NST'
      ),
      customerId: 'gcust_02',
      customerSnapshot: makeCustomerSnap(
        'gcust_02',
        'CUST-00002',
        'CMP-NST02-CUST-002',
        'Neha Kapoor',
        '+919872110002',
        'Punjab'
      ),
      invoiceDate: '2026-11-01',
      dueDate: '2026-11-25',
      invoiceType: 'GST',
      placeOfSupply: 'Punjab',
      termsAndConditions: DEFAULT_TERMS_AND_CONDITIONS,
      items: i2.lineItems,
      totals: i2.totals,
      demoPaidAmount: 40000,
      recordStatus: 'ISSUED',
      createdAt: '2026-11-01T09:15:00.000Z',
      updatedAt: '2026-11-01T09:15:00.000Z',
      grandTotal: 0
    },
    {
      id: 'inv_003',
      invoiceNumber: 'VGD-2026-0001',
      companyId: 'cmp_03',
      companySnapshot: makeCompanySnap(
        'cmp_03',
        'CMP-VGD03',
        'Vanguard Advisory Studio',
        'Punjab',
        false,
        undefined,
        'VGD'
      ),
      customerId: 'gcust_03',
      customerSnapshot: makeCustomerSnap(
        'gcust_03',
        'CUST-00003',
        'CMP-VGD03-CUST-002',
        'Rohit Sharma',
        '+919815010003',
        'Punjab'
      ),
      invoiceDate: '2026-12-01',
      dueDate: '2026-12-16',
      invoiceType: 'NON_GST',
      placeOfSupply: 'Punjab',
      termsAndConditions: DEFAULT_TERMS_AND_CONDITIONS,
      items: i3.lineItems,
      totals: i3.totals,
      demoPaidAmount: 0,
      recordStatus: 'DRAFT',
      createdAt: '2026-12-01T14:00:00.000Z',
      updatedAt: '2026-12-01T14:00:00.000Z',
      grandTotal: 0
    },
    {
      id: 'inv_004',
      invoiceNumber: 'APX-2026-0002',
      companyId: 'cmp_01',
      companySnapshot: makeCompanySnap(
        'cmp_01',
        'CMP-APX01',
        'Apex Industrial Supplies',
        'Punjab',
        true,
        '03AABCA4821K1Z8',
        'APX'
      ),
      customerId: 'gcust_04',
      customerSnapshot: makeCustomerSnap(
        'gcust_04',
        'CUST-00004',
        'CMP-APX01-CUST-003',
        'Satnam Packaging & Allied',
        '+919814310004',
        'Punjab'
      ),
      invoiceDate: '2026-10-15',
      dueDate: '2026-11-14',
      invoiceType: 'GST',
      placeOfSupply: 'Punjab',
      termsAndConditions: DEFAULT_TERMS_AND_CONDITIONS,
      items: i4.lineItems,
      totals: i4.totals,
      demoPaidAmount: 0,
      recordStatus: 'CANCELLED',
      cancelledReason: 'Order revised by customer prior to dispatch.',
      createdAt: '2026-10-15T11:20:00.000Z',
      updatedAt: '2026-10-18T16:00:00.000Z',
      grandTotal: 0
    },
  ];

  return {
    sequenceByCompanyId: {
      cmp_01: 2,
      cmp_02: 1,
      cmp_03: 1,
    },
    invoices: seedRecords,
  };
}

function loadInvoiceState(): PersistedInvoiceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = buildSeedInvoices();
      saveInvoiceState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as PersistedInvoiceState;
    if (!Array.isArray(parsed.invoices)) {
      return buildSeedInvoices();
    }
    return parsed;
  } catch {
    return buildSeedInvoices();
  }
}

function saveInvoiceState(state: PersistedInvoiceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors in prototype
  }
}

let invoiceState: PersistedInvoiceState = loadInvoiceState();

function toListItem(record: InvoiceRecord): InvoiceListItem {
  const { balanceDue, effectiveStatus } = deriveInvoiceLifecycleStatus(record);
  return {
    ...record,
    balanceDue,
    effectiveStatus,
    currency: 'INR',
    paidAmount: Math.max(0, record.grandTotal - balanceDue),
  };
}

async function resolveCompanyAndCustomer(companyId: string, customerId: string) {
  const companies = await getCompanyService().getCompanies();
  const company = companies.find((c) => c.companyId === companyId);
  if (!company) {
    throw new AppApiError({
      message: 'Selected company was not found.',
      statusCode: 404,
      code: 'COMPANY_NOT_FOUND',
    });
  }
  if (company.settings.status !== 'ACTIVE') {
    throw new AppApiError({
      message: `Company "${company.companyName}" is inactive and cannot issue new invoices.`,
      statusCode: 400,
      code: 'INACTIVE_COMPANY',
    });
  }

  const customerDetail = await getCustomerService().getCustomerById(customerId);
  const assoc = customerDetail.associations.find((a) => a.companyId === companyId);
  if (!assoc) {
    throw new AppApiError({
      message: `Customer "${customerDetail.customer.fullName}" is not associated with ${company.companyName}.`,
      statusCode: 400,
      code: 'CUSTOMER_NOT_ASSOCIATED_WITH_COMPANY',
    });
  }

  const companySnapshot: InvoiceCompanySnapshot = {
    companyId: company.companyId,
    companyCode: company.companyCode,
    companyName: company.companyName,
    address: { ...company.address },
    contactPhone: company.contact.mobileNumber,
    contactEmail: company.contact.email,
    gstRegistered: company.gst.gstRegistered,
    gstin: company.gst.gstRegistered ? company.gst.gstin : undefined,
    stateOfRegistration: company.gst.stateOfRegistration,
    defaultCurrency: company.settings.defaultCurrency,
    invoicePrefix: company.settings.invoicePrefix,
  };

  const customerSnapshot: InvoiceCustomerSnapshot = {
    customerId: customerDetail.customer.id,
    customerCode: customerDetail.customer.customerCode,
    companyCustomerCode: assoc.companyCustomerCode,
    customerName: customerDetail.customer.fullName,
    mobile: customerDetail.customer.mobile,
    email: customerDetail.customer.email,
    billingAddress: { ...customerDetail.customer.billingAddress },
    shippingAddress: { ...customerDetail.customer.shippingAddress },
  };

  return { company, companySnapshot, customerSnapshot };
}

export const mockInvoiceService: InvoiceServiceContract = {
  async getInvoices(): Promise<InvoiceListItem[]> {
    await delay();
    return invoiceState.invoices.map(toListItem);
  },

  async getInvoiceById(invoiceId: string): Promise<InvoiceListItem> {
    await delay(160);
    const found = invoiceState.invoices.find((inv) => inv.id === invoiceId);
    if (!found) {
      throw new AppApiError({
        message: 'Invoice record was not found.',
        statusCode: 404,
        code: 'INVOICE_NOT_FOUND',
      });
    }
    return toListItem(found);
  },

  async previewNextInvoiceNumber(companyId: string, invoiceDate?: string): Promise<string> {
    const companies = await getCompanyService().getCompanies();
    const company = companies.find((c) => c.companyId === companyId);
    if (!company) return '';
    const nextSeq = (invoiceState.sequenceByCompanyId[companyId] ?? 0) + 1;
    return formatInvoiceNumber({
      companyCode: company.companyCode,
      invoicePrefix: company.settings.invoicePrefix,
      numberingPreference: company.settings.invoiceNumberingPreference,
      sequence: nextSeq,
      invoiceDate: invoiceDate || new Date().toISOString().slice(0, 10),
    });
  },

  async createInvoice(payload: CreateInvoicePayload): Promise<InvoiceListItem> {
    await delay();
    const { company, companySnapshot, customerSnapshot } = await resolveCompanyAndCustomer(
      payload.companyId,
      payload.customerId
    );

    const effectiveInvoiceType = payload.invoiceType === 'GST' && !company.gst.gstRegistered ? 'NON_GST' : payload.invoiceType;

    const { lineItems, totals } = calculateInvoiceBreakdown({
      items: payload.items,
      invoiceType: effectiveInvoiceType,
      companyStateOfRegistration: company.gst.stateOfRegistration,
      placeOfSupply: payload.placeOfSupply,
    });

    const nextSeq = (invoiceState.sequenceByCompanyId[company.companyId] ?? 0) + 1;
    const invoiceNumber = formatInvoiceNumber({
      companyCode: company.companyCode,
      invoicePrefix: company.settings.invoicePrefix,
      numberingPreference: company.settings.invoiceNumberingPreference,
      sequence: nextSeq,
      invoiceDate: payload.invoiceDate,
    });

    const now = new Date().toISOString();
    const created: InvoiceRecord = {
      id: `inv_${Date.now().toString(36)}`,
      invoiceNumber,
      companyId: company.companyId,
      companySnapshot,
      customerId: customerSnapshot.customerId,
      customerSnapshot,
      invoiceDate: payload.invoiceDate,
      dueDate: payload.dueDate,
      invoiceType: effectiveInvoiceType,
      placeOfSupply: payload.placeOfSupply,
      referenceNumber: payload.referenceNumber?.trim() || undefined,
      purchaseOrderNumber: payload.purchaseOrderNumber?.trim() || undefined,
      notes: payload.notes?.trim() || undefined,
      termsAndConditions: payload.termsAndConditions?.trim() || DEFAULT_TERMS_AND_CONDITIONS,
      items: lineItems,
      totals,
      demoPaidAmount: 0,
      recordStatus: payload.saveAs,
      createdAt: now,
      updatedAt: now,
      grandTotal: 0
    };

    invoiceState = {
      sequenceByCompanyId: {
        ...invoiceState.sequenceByCompanyId,
        [company.companyId]: nextSeq,
      },
      invoices: [created, ...invoiceState.invoices],
    };
    saveInvoiceState(invoiceState);

    return toListItem(created);
  },

  async updateDraftInvoice(
    invoiceId: string,
    payload: UpdateDraftInvoicePayload
  ): Promise<InvoiceListItem> {
    await delay();
    const idx = invoiceState.invoices.findIndex((i) => i.id === invoiceId);
    if (idx === -1) {
      throw new AppApiError({
        message: 'Invoice was not found.',
        statusCode: 404,
        code: 'INVOICE_NOT_FOUND',
      });
    }

    const existing = invoiceState.invoices[idx];
    if (existing.recordStatus !== 'DRAFT') {
      throw new AppApiError({
        message: 'Only DRAFT invoices can be edited. Issued or cancelled invoices are locked.',
        statusCode: 400,
        code: 'INVOICE_NOT_DRAFT',
      });
    }

    const { company, companySnapshot, customerSnapshot } = await resolveCompanyAndCustomer(
      existing.companyId,
      payload.customerId
    );

    const effectiveInvoiceType = payload.invoiceType === 'GST' && !company.gst.gstRegistered ? 'NON_GST' : payload.invoiceType;

    const { lineItems, totals } = calculateInvoiceBreakdown({
      items: payload.items,
      invoiceType: effectiveInvoiceType,
      companyStateOfRegistration: company.gst.stateOfRegistration,
      placeOfSupply: payload.placeOfSupply,
    });

    const updated: InvoiceRecord = {
      ...existing,
      // Company and assigned invoiceNumber remain preserved per company sequence
      companyId: existing.companyId,
      invoiceNumber: existing.invoiceNumber,
      companySnapshot,
      customerId: customerSnapshot.customerId,
      customerSnapshot,
      invoiceDate: payload.invoiceDate,
      dueDate: payload.dueDate,
      invoiceType: effectiveInvoiceType,
      placeOfSupply: payload.placeOfSupply,
      referenceNumber: payload.referenceNumber?.trim() || undefined,
      purchaseOrderNumber: payload.purchaseOrderNumber?.trim() || undefined,
      notes: payload.notes?.trim() || undefined,
      termsAndConditions: payload.termsAndConditions?.trim() || DEFAULT_TERMS_AND_CONDITIONS,
      items: lineItems,
      totals,
      recordStatus: payload.saveAs,
      updatedAt: new Date().toISOString(),
    };

    invoiceState = {
      ...invoiceState,
      invoices: invoiceState.invoices.map((i) => (i.id === invoiceId ? updated : i)),
    };
    saveInvoiceState(invoiceState);

    return toListItem(updated);
  },

  async cancelInvoice(invoiceId: string, reason?: string): Promise<InvoiceListItem> {
    await delay(200);
    const idx = invoiceState.invoices.findIndex((i) => i.id === invoiceId);
    if (idx === -1) {
      throw new AppApiError({
        message: 'Invoice was not found.',
        statusCode: 404,
        code: 'INVOICE_NOT_FOUND',
      });
    }

    const existing = invoiceState.invoices[idx];
    const updated: InvoiceRecord = {
      ...existing,
      recordStatus: 'CANCELLED',
      cancelledReason: reason?.trim() || 'Cancelled by user.',
      updatedAt: new Date().toISOString(),
    };

    invoiceState = {
      ...invoiceState,
      invoices: invoiceState.invoices.map((i) => (i.id === invoiceId ? updated : i)),
    };
    saveInvoiceState(invoiceState);

    return toListItem(updated);
  },
  updatePaymentSummary: function (_invoiceId: string, _arg1: { paidAmount: number; balanceDue: number; effectiveStatus: 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE'; }): unknown {
    throw new Error('Function not implemented.');
  }
};