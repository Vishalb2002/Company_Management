import { AppApiError } from '@/lib/api-error';
import { getCompanyService } from '@/features/companies/services/company.adapter';
import {
  computeConsolidatedOverview,
  formatCompanyCustomerCode,
  formatGlobalCustomerCode,
} from '@/features/customers/utils/customer.utils';
import type {
  AddCompanyAssociationPayload,
  CreateCustomerPayload,
  CustomerCompanyAccount,
  CustomerDetailPayload,
  CustomerListItem,
  CustomerServiceContract,
  EnrichedCompanyAssociation,
  GlobalCustomer,
  UpdateCompanyAssociationPayload,
  UpdateCustomerPayload,
} from '@/features/customers/types/customer.types';

const STORAGE_KEY = 'ca_prototype_customers_v1';

interface PersistedCustomerState {
  globalSequence: number;
  companySequenceByCompanyId: Record<string, number>;
  customers: GlobalCustomer[];
  associations: CustomerCompanyAccount[];
}

function delay(ms = 240): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

const SEED_STATE: PersistedCustomerState = {
  globalSequence: 12,
  companySequenceByCompanyId: {
    cmp_01: 6,
    cmp_02: 4,
    cmp_03: 4,
    cmp_04: 2,
  },
  customers: [
    {
      id: 'gcust_01',
      customerCode: 'CUST-00001',
      fullName: 'Harpreet Singh Gill',
      email: 'harpreet.gill@gillagro.example',
      mobile: '+919814210001',
      alternateMobile: '+919814210099',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: '14 Grain Market Road',
        addressLine2: 'Sector 4',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144001',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '14 Grain Market Road',
        addressLine2: 'Sector 4',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144001',
        country: 'India',
      },
      shippingSameAsBilling: true,
      notes: 'Multi-entity trade partner across industrial and logistics divisions.',
      globalStatus: 'ACTIVE',
      createdAt: '2026-04-10T09:15:00.000Z',
      updatedAt: '2026-11-20T11:30:00.000Z',
    },
    {
      id: 'gcust_02',
      customerCode: 'CUST-00002',
      fullName: 'Neha Kapoor',
      email: 'neha.kapoor@kapoorretail.example',
      mobile: '+919872110002',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: '302 Industrial Area Phase I',
        city: 'Chandigarh',
        district: 'Chandigarh',
        state: 'Chandigarh',
        pinCode: '160002',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: 'Warehouse 9, Zirakpur Highway',
        city: 'Mohali',
        district: 'SAS Nagar',
        state: 'Punjab',
        pinCode: '140603',
        country: 'India',
      },
      shippingSameAsBilling: false,
      notes: 'Separate dispatch warehouse in Mohali.',
      globalStatus: 'ACTIVE',
      createdAt: '2026-04-18T10:00:00.000Z',
      updatedAt: '2026-11-12T15:10:00.000Z',
    },
    {
      id: 'gcust_03',
      customerCode: 'CUST-00003',
      fullName: 'Rohit Sharma',
      email: 'rohit.sharma@example.com',
      mobile: '+919815010003',
      customerType: 'INDIVIDUAL',
      billingAddress: {
        addressLine1: '77 Green Avenue',
        city: 'Amritsar',
        district: 'Amritsar',
        state: 'Punjab',
        pinCode: '143001',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '77 Green Avenue',
        city: 'Amritsar',
        district: 'Amritsar',
        state: 'Punjab',
        pinCode: '143001',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-05-02T14:20:00.000Z',
      updatedAt: '2026-09-05T09:45:00.000Z',
    },
    {
      id: 'gcust_04',
      customerCode: 'CUST-00004',
      fullName: 'Satnam Packaging & Allied',
      email: 'accounts@satnampack.example',
      mobile: '+919814310004',
      alternateMobile: '+919814310044',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: 'Plot 19, Focal Point',
        city: 'Ludhiana',
        district: 'Ludhiana',
        state: 'Punjab',
        pinCode: '141010',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: 'Plot 19, Focal Point',
        city: 'Ludhiana',
        district: 'Ludhiana',
        state: 'Punjab',
        pinCode: '141010',
        country: 'India',
      },
      shippingSameAsBilling: true,
      notes: 'High-volume packaging buyer.',
      globalStatus: 'ACTIVE',
      createdAt: '2026-05-14T11:30:00.000Z',
      updatedAt: '2026-10-19T13:20:00.000Z',
    },
    {
      id: 'gcust_05',
      customerCode: 'CUST-00005',
      fullName: 'Priya Verma',
      email: 'priya.verma@example.com',
      mobile: '+919876110005',
      customerType: 'INDIVIDUAL',
      billingAddress: {
        addressLine1: '45 Model Town',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144003',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '45 Model Town',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144003',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-06-01T08:40:00.000Z',
      updatedAt: '2026-08-22T17:00:00.000Z',
    },
    {
      id: 'gcust_06',
      customerCode: 'CUST-00006',
      fullName: 'Malwa Precision Works',
      email: 'finance@malwaprecision.example',
      mobile: '+919814410006',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: 'C-12 Industrial Estate',
        city: 'Patiala',
        district: 'Patiala',
        state: 'Punjab',
        pinCode: '147001',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: 'C-12 Industrial Estate',
        city: 'Patiala',
        district: 'Patiala',
        state: 'Punjab',
        pinCode: '147001',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-06-19T12:10:00.000Z',
      updatedAt: '2026-11-02T10:05:00.000Z',
    },
    {
      id: 'gcust_07',
      customerCode: 'CUST-00007',
      fullName: 'Gurpreet Kaur Bedi',
      email: 'gurpreet.bedi@example.com',
      mobile: '+919815610007',
      customerType: 'INDIVIDUAL',
      billingAddress: {
        addressLine1: '108 Urban Estate Phase I',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144022',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '108 Urban Estate Phase I',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144022',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-07-07T15:30:00.000Z',
      updatedAt: '2026-07-07T15:30:00.000Z',
    },
    {
      id: 'gcust_08',
      customerCode: 'CUST-00008',
      fullName: 'Doaba Cold Storage Co.',
      email: 'ops@doabacold.example',
      mobile: '+919814710008',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: 'GT Road Bypass',
        city: 'Phagwara',
        district: 'Kapurthala',
        state: 'Punjab',
        pinCode: '144401',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: 'GT Road Bypass',
        city: 'Phagwara',
        district: 'Kapurthala',
        state: 'Punjab',
        pinCode: '144401',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-08-03T09:00:00.000Z',
      updatedAt: '2026-11-28T16:45:00.000Z',
    },
    {
      id: 'gcust_09',
      customerCode: 'CUST-00009',
      fullName: 'Arjun Mehta',
      email: 'arjun.mehta@example.com',
      mobile: '+919872510009',
      customerType: 'INDIVIDUAL',
      billingAddress: {
        addressLine1: '214 Sector 35-A',
        city: 'Chandigarh',
        district: 'Chandigarh',
        state: 'Chandigarh',
        pinCode: '160022',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '214 Sector 35-A',
        city: 'Chandigarh',
        district: 'Chandigarh',
        state: 'Chandigarh',
        pinCode: '160022',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'INACTIVE',
      createdAt: '2026-08-15T13:25:00.000Z',
      updatedAt: '2026-10-10T11:15:00.000Z',
    },
    {
      id: 'gcust_10',
      customerCode: 'CUST-00010',
      fullName: 'Sutlej Steel Traders',
      email: 'billing@sutlejsteel.example',
      mobile: '+919814910010',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: '501 Loha Mandi',
        city: 'Ludhiana',
        district: 'Ludhiana',
        state: 'Punjab',
        pinCode: '141008',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '501 Loha Mandi',
        city: 'Ludhiana',
        district: 'Ludhiana',
        state: 'Punjab',
        pinCode: '141008',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-09-09T10:50:00.000Z',
      updatedAt: '2026-11-30T09:10:00.000Z',
    },
    {
      id: 'gcust_11',
      customerCode: 'CUST-00011',
      fullName: 'Kavita Joshi',
      email: 'kavita.joshi@example.com',
      mobile: '+919815910011',
      customerType: 'INDIVIDUAL',
      billingAddress: {
        addressLine1: '18 Civil Lines',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144001',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '18 Civil Lines',
        city: 'Jalandhar',
        district: 'Jalandhar',
        state: 'Punjab',
        pinCode: '144001',
        country: 'India',
      },
      shippingSameAsBilling: true,
      globalStatus: 'ACTIVE',
      createdAt: '2026-09-24T16:15:00.000Z',
      updatedAt: '2026-09-24T16:15:00.000Z',
    },
    {
      id: 'gcust_12',
      customerCode: 'CUST-00012',
      fullName: 'Northern Heritage Crafts',
      email: 'orders@heritagecrafts.example',
      mobile: '+919814610012',
      customerType: 'BUSINESS',
      billingAddress: {
        addressLine1: '92 Lawrence Road',
        city: 'Amritsar',
        district: 'Amritsar',
        state: 'Punjab',
        pinCode: '143001',
        country: 'India',
      },
      shippingAddress: {
        addressLine1: '92 Lawrence Road',
        city: 'Amritsar',
        district: 'Amritsar',
        state: 'Punjab',
        pinCode: '143001',
        country: 'India',
      },
      shippingSameAsBilling: true,
      notes: 'Inactive profile kept for historical reference.',
      globalStatus: 'INACTIVE',
      createdAt: '2026-10-04T11:40:00.000Z',
      updatedAt: '2026-11-15T14:00:00.000Z',
    },
  ],
  associations: [
    {
      id: 'cca_01',
      customerId: 'gcust_01',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-001',
      accountStatus: 'ACTIVE',
      openingBalance: 45000,
      creditLimit: 500000,
      paymentTerms: 'NET_30',
      outstandingAmount: 128000,
      createdAt: '2026-04-10T09:15:00.000Z',
      updatedAt: '2026-11-20T11:30:00.000Z',
    },
    {
      id: 'cca_02',
      customerId: 'gcust_01',
      companyId: 'cmp_02',
      companyCustomerCode: 'CMP-NST02-CUST-001',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 300000,
      paymentTerms: 'NET_15',
      outstandingAmount: 64000,
      createdAt: '2026-05-05T10:00:00.000Z',
      updatedAt: '2026-11-10T10:00:00.000Z',
    },
    {
      id: 'cca_03',
      customerId: 'gcust_01',
      companyId: 'cmp_03',
      companyCustomerCode: 'CMP-VGD03-CUST-001',
      accountStatus: 'INACTIVE',
      openingBalance: 10000,
      creditLimit: 100000,
      paymentTerms: 'DUE_ON_RECEIPT',
      outstandingAmount: 10000,
      createdAt: '2026-07-20T12:00:00.000Z',
      updatedAt: '2026-10-01T12:00:00.000Z',
    },
    {
      id: 'cca_04',
      customerId: 'gcust_02',
      companyId: 'cmp_02',
      companyCustomerCode: 'CMP-NST02-CUST-002',
      accountStatus: 'ACTIVE',
      openingBalance: 25000,
      creditLimit: 400000,
      paymentTerms: 'NET_30',
      outstandingAmount: 92500,
      createdAt: '2026-04-18T10:00:00.000Z',
      updatedAt: '2026-11-12T15:10:00.000Z',
    },
    {
      id: 'cca_05',
      customerId: 'gcust_02',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-002',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 250000,
      paymentTerms: 'NET_45',
      outstandingAmount: 55000,
      createdAt: '2026-06-11T09:20:00.000Z',
      updatedAt: '2026-11-08T09:20:00.000Z',
    },
    {
      id: 'cca_06',
      customerId: 'gcust_03',
      companyId: 'cmp_03',
      companyCustomerCode: 'CMP-VGD03-CUST-002',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 75000,
      paymentTerms: 'DUE_ON_RECEIPT',
      outstandingAmount: 18500,
      createdAt: '2026-05-02T14:20:00.000Z',
      updatedAt: '2026-09-05T09:45:00.000Z',
    },
    {
      id: 'cca_07',
      customerId: 'gcust_04',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-003',
      accountStatus: 'ACTIVE',
      openingBalance: 60000,
      creditLimit: 650000,
      paymentTerms: 'NET_30',
      outstandingAmount: 215000,
      createdAt: '2026-05-14T11:30:00.000Z',
      updatedAt: '2026-10-19T13:20:00.000Z',
    },
    {
      id: 'cca_08',
      customerId: 'gcust_05',
      companyId: 'cmp_03',
      companyCustomerCode: 'CMP-VGD03-CUST-003',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 50000,
      paymentTerms: 'NET_15',
      outstandingAmount: 0,
      createdAt: '2026-06-01T08:40:00.000Z',
      updatedAt: '2026-08-22T17:00:00.000Z',
    },
    {
      id: 'cca_09',
      customerId: 'gcust_06',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-004',
      accountStatus: 'ACTIVE',
      openingBalance: 35000,
      creditLimit: 450000,
      paymentTerms: 'NET_30',
      outstandingAmount: 142000,
      createdAt: '2026-06-19T12:10:00.000Z',
      updatedAt: '2026-11-02T10:05:00.000Z',
    },
    {
      id: 'cca_10',
      customerId: 'gcust_07',
      companyId: 'cmp_02',
      companyCustomerCode: 'CMP-NST02-CUST-003',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 60000,
      paymentTerms: 'DUE_ON_RECEIPT',
      outstandingAmount: 12000,
      createdAt: '2026-07-07T15:30:00.000Z',
      updatedAt: '2026-07-07T15:30:00.000Z',
    },
    {
      id: 'cca_11',
      customerId: 'gcust_08',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-005',
      accountStatus: 'ACTIVE',
      openingBalance: 80000,
      creditLimit: 750000,
      paymentTerms: 'NET_45',
      outstandingAmount: 265000,
      createdAt: '2026-08-03T09:00:00.000Z',
      updatedAt: '2026-11-28T16:45:00.000Z',
    },
    {
      id: 'cca_12',
      customerId: 'gcust_08',
      companyId: 'cmp_02',
      companyCustomerCode: 'CMP-NST02-CUST-004',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 350000,
      paymentTerms: 'NET_30',
      outstandingAmount: 84000,
      createdAt: '2026-08-20T11:00:00.000Z',
      updatedAt: '2026-11-25T11:00:00.000Z',
    },
    {
      id: 'cca_13',
      customerId: 'gcust_09',
      companyId: 'cmp_03',
      companyCustomerCode: 'CMP-VGD03-CUST-004',
      accountStatus: 'INACTIVE',
      openingBalance: 5000,
      creditLimit: 40000,
      paymentTerms: 'NET_15',
      outstandingAmount: 5000,
      createdAt: '2026-08-15T13:25:00.000Z',
      updatedAt: '2026-10-10T11:15:00.000Z',
    },
    {
      id: 'cca_14',
      customerId: 'gcust_10',
      companyId: 'cmp_01',
      companyCustomerCode: 'CMP-APX01-CUST-006',
      accountStatus: 'ACTIVE',
      openingBalance: 120000,
      creditLimit: 900000,
      paymentTerms: 'NET_60',
      outstandingAmount: 340000,
      createdAt: '2026-09-09T10:50:00.000Z',
      updatedAt: '2026-11-30T09:10:00.000Z',
    },
    {
      id: 'cca_15',
      customerId: 'gcust_11',
      companyId: 'cmp_03',
      companyCustomerCode: 'CMP-VGD03-CUST-005',
      accountStatus: 'ACTIVE',
      openingBalance: 0,
      creditLimit: 30000,
      paymentTerms: 'DUE_ON_RECEIPT',
      outstandingAmount: 0,
      createdAt: '2026-09-24T16:15:00.000Z',
      updatedAt: '2026-09-24T16:15:00.000Z',
    },
  ],
};

function cloneSeed(): PersistedCustomerState {
  return {
    globalSequence: SEED_STATE.globalSequence,
    companySequenceByCompanyId: { ...SEED_STATE.companySequenceByCompanyId },
    customers: SEED_STATE.customers.map((c) => ({
      ...c,
      billingAddress: { ...c.billingAddress },
      shippingAddress: { ...c.shippingAddress },
    })),
    associations: SEED_STATE.associations.map((a) => ({ ...a })),
  };
}

function loadRepository(): PersistedCustomerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = cloneSeed();
      saveRepository(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as PersistedCustomerState;
    if (!Array.isArray(parsed.customers) || !Array.isArray(parsed.associations)) {
      return cloneSeed();
    }
    return parsed;
  } catch {
    return cloneSeed();
  }
}

function saveRepository(state: PersistedCustomerState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode issues in prototype
  }
}

let repoState: PersistedCustomerState = loadRepository();

async function getCompanyLookup() {
  const companies = await getCompanyService().getCompanies();
  const byId = new Map(companies.map((c) => [c.companyId, c]));
  return { companies, byId };
}

function enrichAssociation(
  assoc: CustomerCompanyAccount,
  companyLookup: Map<
    string,
    { companyName: string; companyCode: string; settings: { status: string } }
  >
): EnrichedCompanyAssociation {
  const company = companyLookup.get(assoc.companyId);
  return {
    ...assoc,
    companyName: company?.companyName ?? 'Unknown Company',
    companyCode: company?.companyCode ?? assoc.companyId,
    companyActive: company ? company.settings.status === 'ACTIVE' : false,
  };
}

function buildCustomerDetail(
  customer: GlobalCustomer,
  allAssociations: CustomerCompanyAccount[],
  companyLookup: Map<
    string,
    { companyName: string; companyCode: string; settings: { status: string } }
  >
): CustomerDetailPayload {
  const customerAssocs = allAssociations
    .filter((a) => a.customerId === customer.id)
    .map((a) => enrichAssociation(a, companyLookup));

  return {
    customer: { ...customer },
    associations: customerAssocs,
    consolidated: computeConsolidatedOverview(customerAssocs),
  };
}

export const mockCustomerService: CustomerServiceContract = {
  async getCustomers(): Promise<CustomerListItem[]> {
    await delay();
    const { byId } = await getCompanyLookup();

    return repoState.customers.map((customer) => {
      const assocs = repoState.associations
        .filter((a) => a.customerId === customer.id)
        .map((a) => {
          const company = byId.get(a.companyId);
          return {
            associationId: a.id,
            companyId: a.companyId,
            companyName: company?.companyName ?? 'Unknown Company',
            companyCode: company?.companyCode ?? a.companyId,
            companyCustomerCode: a.companyCustomerCode,
            accountStatus: a.accountStatus,
            outstandingAmount: a.outstandingAmount,
          };
        });

      const consolidatedOutstanding = assocs.reduce(
        (sum, item) => sum + item.outstandingAmount,
        0
      );

      return {
        ...customer,
        associatedCompanies: assocs,
        consolidatedOutstanding,
      };
    });
  },

  async getCustomerById(customerId: string): Promise<CustomerDetailPayload> {
    await delay(180);
    const customer = repoState.customers.find((c) => c.id === customerId);
    if (!customer) {
      throw new AppApiError({
        message: 'Customer record was not found.',
        statusCode: 404,
        code: 'CUSTOMER_NOT_FOUND',
      });
    }
    const { byId } = await getCompanyLookup();
    return buildCustomerDetail(customer, repoState.associations, byId);
  },

  async createCustomer(payload: CreateCustomerPayload): Promise<CustomerDetailPayload> {
    await delay();
    if (!payload.companyAssignments || payload.companyAssignments.length === 0) {
      throw new AppApiError({
        message: 'At least one active company assignment is required.',
        statusCode: 400,
        code: 'COMPANY_ASSIGNMENT_REQUIRED',
      });
    }

    const { byId } = await getCompanyLookup();

    // Validate all selected companies exist, are active, and have no duplicates
    const seenCompanies = new Set<string>();
    for (const assignment of payload.companyAssignments) {
      if (seenCompanies.has(assignment.companyId)) {
        throw new AppApiError({
          message: 'Duplicate company assignment is not allowed for a customer.',
          statusCode: 409,
          code: 'DUPLICATE_COMPANY_ASSOCIATION',
        });
      }
      seenCompanies.add(assignment.companyId);

      const company = byId.get(assignment.companyId);
      if (!company) {
        throw new AppApiError({
          message: `Selected company (${assignment.companyId}) was not found.`,
          statusCode: 404,
          code: 'COMPANY_NOT_FOUND',
        });
      }
      if (company.settings.status !== 'ACTIVE') {
        throw new AppApiError({
          message: `Cannot assign customer to inactive company "${company.companyName}".`,
          statusCode: 400,
          code: 'INACTIVE_COMPANY_ASSIGNMENT',
        });
      }
    }

    const nextGlobalSeq = repoState.globalSequence + 1;
    const customerCode = formatGlobalCustomerCode(nextGlobalSeq);
    const now = new Date().toISOString();
    const customerId = `gcust_${Date.now().toString(36)}_${nextGlobalSeq}`;

    const shipping = payload.shippingSameAsBilling
      ? { ...payload.billingAddress }
      : { ...payload.shippingAddress };

    const newCustomer: GlobalCustomer = {
      id: customerId,
      customerCode,
      fullName: payload.fullName.trim(),
      mobile: payload.mobile.trim(),
      alternateMobile: payload.alternateMobile?.trim() || undefined,
      email: payload.email?.trim() || undefined,
      customerType: payload.customerType,
      billingAddress: { ...payload.billingAddress },
      shippingAddress: shipping,
      shippingSameAsBilling: payload.shippingSameAsBilling,
      notes: payload.notes?.trim() || undefined,
      globalStatus: payload.globalStatus,
      createdAt: now,
      updatedAt: now,
    };

    const nextCompanySeqs = { ...repoState.companySequenceByCompanyId };
    const createdAssociations: CustomerCompanyAccount[] = payload.companyAssignments.map(
      (assignment, idx) => {
        const company = byId.get(assignment.companyId)!;
        const currentSeq = (nextCompanySeqs[assignment.companyId] ?? 0) + 1;
        nextCompanySeqs[assignment.companyId] = currentSeq;

        const generatedCode =
          assignment.companyCustomerCode?.trim() ||
          formatCompanyCustomerCode(company.companyCode, currentSeq);

        return {
          id: `cca_${Date.now().toString(36)}_${idx}`,
          customerId,
          companyId: assignment.companyId,
          companyCustomerCode: generatedCode,
          accountStatus: assignment.accountStatus,
          openingBalance: assignment.openingBalance,
          creditLimit: assignment.creditLimit,
          paymentTerms: assignment.paymentTerms,
          outstandingAmount: Math.max(0, assignment.openingBalance),
          createdAt: now,
          updatedAt: now,
        };
      }
    );

    repoState = {
      globalSequence: nextGlobalSeq,
      companySequenceByCompanyId: nextCompanySeqs,
      customers: [newCustomer, ...repoState.customers],
      associations: [...createdAssociations, ...repoState.associations],
    };
    saveRepository(repoState);

    return buildCustomerDetail(newCustomer, repoState.associations, byId);
  },

  async updateCustomer(
    customerId: string,
    payload: UpdateCustomerPayload
  ): Promise<CustomerDetailPayload> {
    await delay();
    const index = repoState.customers.findIndex((c) => c.id === customerId);
    if (index === -1) {
      throw new AppApiError({
        message: 'Customer record was not found.',
        statusCode: 404,
        code: 'CUSTOMER_NOT_FOUND',
      });
    }

    const existing = repoState.customers[index];
    const shipping = payload.shippingSameAsBilling
      ? { ...payload.billingAddress }
      : { ...payload.shippingAddress };

    const updatedCustomer: GlobalCustomer = {
      ...existing,
      // Permanent global ID & customerCode remain immutable
      id: existing.id,
      customerCode: existing.customerCode,
      fullName: payload.fullName.trim(),
      mobile: payload.mobile.trim(),
      alternateMobile: payload.alternateMobile?.trim() || undefined,
      email: payload.email?.trim() || undefined,
      customerType: payload.customerType,
      billingAddress: { ...payload.billingAddress },
      shippingAddress: shipping,
      shippingSameAsBilling: payload.shippingSameAsBilling,
      notes: payload.notes?.trim() || undefined,
      globalStatus: payload.globalStatus,
      updatedAt: new Date().toISOString(),
    };

    repoState = {
      ...repoState,
      customers: repoState.customers.map((c) => (c.id === customerId ? updatedCustomer : c)),
    };
    saveRepository(repoState);

    const { byId } = await getCompanyLookup();
    return buildCustomerDetail(updatedCustomer, repoState.associations, byId);
  },

  async addCompanyAssociation(
    payload: AddCompanyAssociationPayload
  ): Promise<EnrichedCompanyAssociation> {
    await delay();
    const customer = repoState.customers.find((c) => c.id === payload.customerId);
    if (!customer) {
      throw new AppApiError({
        message: 'Customer record was not found.',
        statusCode: 404,
        code: 'CUSTOMER_NOT_FOUND',
      });
    }

    const { byId } = await getCompanyLookup();
    const company = byId.get(payload.companyId);
    if (!company) {
      throw new AppApiError({
        message: 'Selected company was not found.',
        statusCode: 404,
        code: 'COMPANY_NOT_FOUND',
      });
    }
    if (company.settings.status !== 'ACTIVE') {
      throw new AppApiError({
        message: `Cannot associate customer with inactive company "${company.companyName}".`,
        statusCode: 400,
        code: 'INACTIVE_COMPANY_ASSIGNMENT',
      });
    }

    const duplicate = repoState.associations.some(
      (a) => a.customerId === payload.customerId && a.companyId === payload.companyId
    );
    if (duplicate) {
      throw new AppApiError({
        message: `This customer is already associated with ${company.companyName}.`,
        statusCode: 409,
        code: 'DUPLICATE_COMPANY_ASSOCIATION',
      });
    }

    const nextSeq = (repoState.companySequenceByCompanyId[payload.companyId] ?? 0) + 1;
    const now = new Date().toISOString();
    const code =
      payload.companyCustomerCode?.trim() ||
      formatCompanyCustomerCode(company.companyCode, nextSeq);

    const created: CustomerCompanyAccount = {
      id: `cca_${Date.now().toString(36)}`,
      customerId: payload.customerId,
      companyId: payload.companyId,
      companyCustomerCode: code,
      accountStatus: payload.accountStatus,
      openingBalance: payload.openingBalance,
      creditLimit: payload.creditLimit,
      paymentTerms: payload.paymentTerms,
      outstandingAmount: Math.max(0, payload.openingBalance),
      createdAt: now,
      updatedAt: now,
    };

    repoState = {
      ...repoState,
      companySequenceByCompanyId: {
        ...repoState.companySequenceByCompanyId,
        [payload.companyId]: nextSeq,
      },
      associations: [created, ...repoState.associations],
    };
    saveRepository(repoState);

    return enrichAssociation(created, byId);
  },

  async updateCompanyAssociation(
    payload: UpdateCompanyAssociationPayload
  ): Promise<EnrichedCompanyAssociation> {
    await delay(200);
    const index = repoState.associations.findIndex((a) => a.id === payload.associationId);
    if (index === -1) {
      throw new AppApiError({
        message: 'Company association was not found.',
        statusCode: 404,
        code: 'ASSOCIATION_NOT_FOUND',
      });
    }

    const existing = repoState.associations[index];
    const updated: CustomerCompanyAccount = {
      ...existing,
      // companyCustomerCode and companyId remain preserved
      accountStatus: payload.accountStatus,
      openingBalance: payload.openingBalance,
      creditLimit: payload.creditLimit,
      paymentTerms: payload.paymentTerms,
      updatedAt: new Date().toISOString(),
    };

    repoState = {
      ...repoState,
      associations: repoState.associations.map((a) =>
        a.id === payload.associationId ? updated : a
      ),
    };
    saveRepository(repoState);

    const { byId } = await getCompanyLookup();
    return enrichAssociation(updated, byId);
  },

  async removeCompanyAssociation(associationId: string): Promise<void> {
    await delay(200);
    const exists = repoState.associations.some((a) => a.id === associationId);
    if (!exists) {
      throw new AppApiError({
        message: 'Company association was not found.',
        statusCode: 404,
        code: 'ASSOCIATION_NOT_FOUND',
      });
    }

    // Removes association link only; preserves global customer and historical records
    repoState = {
      ...repoState,
      associations: repoState.associations.filter((a) => a.id !== associationId),
    };
    saveRepository(repoState);
  },
};