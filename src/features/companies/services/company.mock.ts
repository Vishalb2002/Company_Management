import { AppApiError } from '@/lib/api-error';
import { normalizeCompanyCode, normalizeGstin } from '@/features/companies/utils/company.utils';
import type {
  CompanyRecord,
  CompanyServiceContract,
  CreateCompanyPayload,
  UpdateCompanyPayload,
  UpdateCompanyStatusPayload,
} from '@/features/companies/types/company.types';

function delay(ms = 320): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

const INITIAL_COMPANIES: CompanyRecord[] = [
  {
      companyId: 'cmp_01',
      companyCode: 'CMP-APX01',
      companyName: 'Apex Industrial Supplies',
      legalBusinessName: 'Apex Industrial Supplies Private Limited',
      businessType: 'Private Limited Company',
      businessDescription: 'Industrial fasteners, valves, and plant maintenance supplies.',
      contact: {
          primaryContactPerson: 'Rajesh Verma',
          mobileNumber: '+919814011223',
          email: 'accounts@apexindustrial.demo',
          alternateContactNumber: '+919814011224',
          website: 'https://apexindustrial.demo',
      },
      address: {
          addressLine1: 'Plot 42, Focal Point Phase II',
          addressLine2: 'Near Transport Nagar',
          city: 'Jalandhar',
          district: 'Jalandhar',
          state: 'Punjab',
          pinCode: '144012',
          country: 'India',
      },
      gst: {
          gstRegistered: true,
          gstin: '03AABCA4821K1Z8',
          gstRegistrationType: 'REGULAR',
          stateOfRegistration: 'Punjab',
          defaultGstInvoicePreference: true,
      },
      settings: {
          status: 'ACTIVE',
          financialYearStart: '04-01',
          defaultCurrency: 'INR',
          invoicePrefix: 'APX',
          invoiceNumberingPreference: 'YEARLY_RESET',
      },
      createdAt: '2026-04-02T09:30:00.000Z',
      updatedAt: '2026-11-18T14:15:00.000Z',
      gstRegistration: undefined
  },
  {
      companyId: 'cmp_02',
      companyCode: 'CMP-NST02',
      companyName: 'Northstar Logistics',
      legalBusinessName: 'Northstar Logistics & Warehousing LLP',
      businessType: 'Limited Liability Partnership (LLP)',
      businessDescription: 'Regional freight movement and temperature-controlled storage.',
      contact: {
          primaryContactPerson: 'Simranjeet Kaur',
          mobileNumber: '+919872055410',
          email: 'billing@northstarlogistics.demo',
          website: 'https://northstarlogistics.demo',
      },
      address: {
          addressLine1: 'SCO 18, Sector 17-C',
          city: 'Chandigarh',
          district: 'Chandigarh',
          state: 'Chandigarh',
          pinCode: '160017',
          country: 'India',
      },
      gst: {
          gstRegistered: true,
          gstin: '04AAKFN7712M1Z2',
          gstRegistrationType: 'REGULAR',
          stateOfRegistration: 'Chandigarh',
          defaultGstInvoicePreference: true,
      },
      settings: {
          status: 'ACTIVE',
          financialYearStart: '04-01',
          defaultCurrency: 'INR',
          invoicePrefix: 'NST',
          invoiceNumberingPreference: 'CONTINUOUS',
      },
      createdAt: '2026-05-11T11:00:00.000Z',
      updatedAt: '2026-10-29T16:40:00.000Z',
      gstRegistration: undefined
  },
  {
      companyId: 'cmp_03',
      companyCode: 'CMP-VGD03',
      companyName: 'Vanguard Advisory Studio',
      legalBusinessName: 'Vanguard Advisory & Tax Studio',
      businessType: 'Sole Proprietorship',
      businessDescription: 'Non-GST compliance consulting and bookkeeping support.',
      contact: {
          primaryContactPerson: 'Ananya Malhotra',
          mobileNumber: '+919815509876',
          email: 'desk@vanguardadvisory.demo',
      },
      address: {
          addressLine1: '204 Model Town Market Road',
          city: 'Ludhiana',
          district: 'Ludhiana',
          state: 'Punjab',
          pinCode: '141002',
          country: 'India',
      },
      gst: {
          gstRegistered: false,
          gstin: undefined,
          gstRegistrationType: 'UNREGISTERED',
          stateOfRegistration: 'Punjab',
          defaultGstInvoicePreference: false,
      },
      settings: {
          status: 'ACTIVE',
          financialYearStart: '04-01',
          defaultCurrency: 'INR',
          invoicePrefix: 'VGD',
          invoiceNumberingPreference: 'YEARLY_RESET',
      },
      createdAt: '2026-07-19T08:20:00.000Z',
      updatedAt: '2026-09-12T10:10:00.000Z',
      gstRegistration: undefined
  },
  {
      companyId: 'cmp_04',
      companyCode: 'CMP-HRZ04',
      companyName: 'Horizon Legacy Trading',
      legalBusinessName: 'Horizon Legacy Trading Co.',
      businessType: 'Partnership Firm',
      businessDescription: 'Legacy wholesale trading unit currently paused for restructuring.',
      contact: {
          primaryContactPerson: 'Vikramjit Gill',
          mobileNumber: '+919814887766',
          email: 'ops@horizontrading.demo',
      },
      address: {
          addressLine1: '88 Grand Trunk Road',
          city: 'Amritsar',
          district: 'Amritsar',
          state: 'Punjab',
          pinCode: '143001',
          country: 'India',
      },
      gst: {
          gstRegistered: true,
          gstin: '03AABFH3390P1Z4',
          gstRegistrationType: 'COMPOSITION',
          stateOfRegistration: 'Punjab',
          defaultGstInvoicePreference: false,
      },
      settings: {
          status: 'INACTIVE',
          financialYearStart: '04-01',
          defaultCurrency: 'INR',
          invoicePrefix: 'HRZ',
          invoiceNumberingPreference: 'MONTHLY_RESET',
      },
      createdAt: '2026-03-05T13:45:00.000Z',
      updatedAt: '2026-11-25T12:00:00.000Z',
      gstRegistration: undefined
  },
];

let companiesStore: CompanyRecord[] = [...INITIAL_COMPANIES];

export const mockCompanyService: CompanyServiceContract = {
  async getCompanies(): Promise<CompanyRecord[]> {
    await delay();
    return [...companiesStore];
  },

  async getCompanyById(companyId: string): Promise<CompanyRecord> {
    await delay(200);
    const found = companiesStore.find((c) => c.companyId === companyId);
    if (!found) {
      throw new AppApiError({
        message: 'Company record was not found.',
        statusCode: 404,
        code: 'COMPANY_NOT_FOUND',
      });
    }
    return { ...found };
  },

  async createCompany(payload: CreateCompanyPayload): Promise<CompanyRecord> {
    await delay();
    const normalizedCode = normalizeCompanyCode(payload.companyCode);
    const duplicate = companiesStore.some(
      (c) => normalizeCompanyCode(c.companyCode) === normalizedCode
    );
    if (duplicate) {
      throw new AppApiError({
        message: `Company code "${normalizedCode}" already exists.`,
        statusCode: 409,
        code: 'DUPLICATE_COMPANY_CODE',
      });
    }

    const now = new Date().toISOString();
    const created: CompanyRecord = {
        companyId: `cmp_${Date.now().toString(36)}`,
        companyCode: normalizedCode,
        companyName: payload.companyName.trim(),
        legalBusinessName: payload.legalBusinessName.trim(),
        businessType: payload.businessType.trim(),
        businessDescription: payload.businessDescription?.trim() || undefined,
        logoUrl: payload.logoUrl?.trim() || undefined,
        contact: {
            ...payload.contact,
            primaryContactPerson: payload.contact.primaryContactPerson.trim(),
            mobileNumber: payload.contact.mobileNumber.trim(),
            email: payload.contact.email.trim(),
            alternateContactNumber: payload.contact.alternateContactNumber?.trim() || undefined,
            website: payload.contact.website?.trim() || undefined,
        },
        address: {
            ...payload.address,
            addressLine1: payload.address.addressLine1.trim(),
            addressLine2: payload.address.addressLine2?.trim() || undefined,
            city: payload.address.city.trim(),
            district: payload.address.district.trim(),
            state: payload.address.state.trim(),
            pinCode: payload.address.pinCode.trim(),
            country: payload.address.country.trim(),
        },
        gst: {
            gstRegistered: payload.gst.gstRegistered,
            gstin: payload.gst.gstRegistered ? normalizeGstin(payload.gst.gstin) : undefined,
            gstRegistrationType: payload.gst.gstRegistered
                ? payload.gst.gstRegistrationType
                : 'UNREGISTERED',
            stateOfRegistration: payload.gst.stateOfRegistration.trim(),
            defaultGstInvoicePreference: payload.gst.gstRegistered
                ? payload.gst.defaultGstInvoicePreference
                : false,
        },
        settings: {
            status: payload.settings.status,
            financialYearStart: payload.settings.financialYearStart,
            defaultCurrency: payload.settings.defaultCurrency,
            invoicePrefix: payload.settings.invoicePrefix?.trim().toUpperCase() || undefined,
            invoiceNumberingPreference: payload.settings.invoiceNumberingPreference,
        },
        createdAt: now,
        updatedAt: now,
        gstRegistration: undefined
    };

    companiesStore = [created, ...companiesStore];
    return { ...created };
  },

  async updateCompany(companyId: string, payload: UpdateCompanyPayload): Promise<CompanyRecord> {
    await delay();
    const index = companiesStore.findIndex((c) => c.companyId === companyId);
    if (index === -1) {
      throw new AppApiError({
        message: 'Company record was not found.',
        statusCode: 404,
        code: 'COMPANY_NOT_FOUND',
      });
    }

    const existing = companiesStore[index];
    const updated: CompanyRecord = {
      ...existing,
      // companyId and companyCode remain strictly immutable
      companyId: existing.companyId,
      companyCode: existing.companyCode,
      companyName: payload.companyName.trim(),
      legalBusinessName: payload.legalBusinessName.trim(),
      businessType: payload.businessType.trim(),
      businessDescription: payload.businessDescription?.trim() || undefined,
      logoUrl: payload.logoUrl?.trim() || undefined,
      contact: {
        ...payload.contact,
        primaryContactPerson: payload.contact.primaryContactPerson.trim(),
        mobileNumber: payload.contact.mobileNumber.trim(),
        email: payload.contact.email.trim(),
        alternateContactNumber: payload.contact.alternateContactNumber?.trim() || undefined,
        website: payload.contact.website?.trim() || undefined,
      },
      address: {
        ...payload.address,
        addressLine1: payload.address.addressLine1.trim(),
        addressLine2: payload.address.addressLine2?.trim() || undefined,
        city: payload.address.city.trim(),
        district: payload.address.district.trim(),
        state: payload.address.state.trim(),
        pinCode: payload.address.pinCode.trim(),
        country: payload.address.country.trim(),
      },
      gst: {
        gstRegistered: payload.gst.gstRegistered,
        gstin: payload.gst.gstRegistered ? normalizeGstin(payload.gst.gstin) : undefined,
        gstRegistrationType: payload.gst.gstRegistered
          ? payload.gst.gstRegistrationType
          : 'UNREGISTERED',
        stateOfRegistration: payload.gst.stateOfRegistration.trim(),
        defaultGstInvoicePreference: payload.gst.gstRegistered
          ? payload.gst.defaultGstInvoicePreference
          : false,
      },
      settings: {
        ...existing.settings,
        financialYearStart: payload.settings.financialYearStart,
        defaultCurrency: payload.settings.defaultCurrency,
        invoicePrefix: payload.settings.invoicePrefix?.trim().toUpperCase() || undefined,
        invoiceNumberingPreference: payload.settings.invoiceNumberingPreference,
      },
      updatedAt: new Date().toISOString(),
    };

    companiesStore = companiesStore.map((item) =>
      item.companyId === companyId ? updated : item
    );
    return { ...updated };
  },

  async updateCompanyStatus(payload: UpdateCompanyStatusPayload): Promise<CompanyRecord> {
    await delay(250);
    const index = companiesStore.findIndex((c) => c.companyId === payload.companyId);
    if (index === -1) {
      throw new AppApiError({
        message: 'Company record was not found.',
        statusCode: 404,
        code: 'COMPANY_NOT_FOUND',
      });
    }

    const updated: CompanyRecord = {
      ...companiesStore[index],
      settings: {
        ...companiesStore[index].settings,
        status: payload.status,
      },
      updatedAt: new Date().toISOString(),
    };

    companiesStore = companiesStore.map((item) =>
      item.companyId === payload.companyId ? updated : item
    );
    return { ...updated };
  },
};