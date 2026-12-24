import { z } from 'zod';
import {
  COMPANY_CODE_REGEX,
  GSTIN_REGEX,
  PIN_CODE_REGEX,
} from '@/features/companies/constants/company.constants';
import { isValidEmail, isValidMobile } from '@/features/auth/utils/auth.utils';

const optionalPhoneSchema = z
  .string()
  .trim()
  .optional()
  .refine((val) => !val || isValidMobile(val), 'Enter a valid alternate mobile number.');

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .refine((val) => {
    if (!val) return true;
    try {
      const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
      const parsed = new URL(candidate);
      return parsed.hostname.includes('.');
    } catch {
      return false;
    }
  }, 'Enter a valid website URL.');

export const companyContactSchema = z.object({
  primaryContactPerson: z.string().trim().min(2, 'Primary contact person is required.'),
  mobileNumber: z
    .string()
    .trim()
    .min(1, 'Mobile number is required.')
    .refine(isValidMobile, 'Enter a valid mobile number.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .refine(isValidEmail, 'Enter a valid email address.'),
  alternateContactNumber: optionalPhoneSchema,
  website: optionalUrlSchema,
});

export const companyAddressSchema = z.object({
  addressLine1: z.string().trim().min(3, 'Address Line 1 is required.'),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required.'),
  district: z.string().trim().min(2, 'District is required.'),
  state: z.string().trim().min(2, 'State is required.'),
  pinCode: z
    .string()
    .trim()
    .min(1, 'PIN code is required.')
    .refine((val) => PIN_CODE_REGEX.test(val), 'Enter a valid 6-digit PIN code.'),
  country: z.string().trim().min(2, 'Country is required.'),
});

export const companyGstSchema = z
  .object({
    gstRegistered: z.boolean(),
    gstin: z.string().trim().optional(),
    gstRegistrationType: z.enum([
      'REGULAR',
      'COMPOSITION',
      'UNREGISTERED',
      'SEZ_DEVELOPER',
      'INPUT_SERVICE_DISTRIBUTOR',
    ]),
    stateOfRegistration: z.string().trim().min(2, 'State of registration is required.'),
    defaultGstInvoicePreference: z.boolean(),
  })
  .superRefine((gst, ctx) => {
    if (gst.gstRegistered) {
      const cleaned = (gst.gstin ?? '').toUpperCase();
      if (!cleaned) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['gstin'],
          message: 'GSTIN is required when GST Registered is Yes.',
        });
      } else if (!GSTIN_REGEX.test(cleaned)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['gstin'],
          message: 'Enter a valid 15-character GSTIN (e.g., 03AABCA1234F1Z5).',
        });
      }
    }
  });

export const companySettingsSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
  financialYearStart: z.string().trim().min(1, 'Financial year start is required.'),
  defaultCurrency: z.string().trim().min(2, 'Default currency is required.'),
  invoicePrefix: z
    .string()
    .trim()
    .max(16, 'Invoice prefix must be 16 characters or fewer.')
    .optional(),
  invoiceNumberingPreference: z.enum(['YEARLY_RESET', 'CONTINUOUS', 'MONTHLY_RESET']),
});

export function createCompanyFormSchema(existingCodes: string[]) {
  const normalizedExisting = new Set(existingCodes.map((c) => c.trim().toUpperCase()));

  return z.object({
    companyName: z.string().trim().min(2, 'Company name is required.'),
    companyCode: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .refine((val) => val.length > 0, 'Company code is required.')
      .refine(
        (val) => COMPANY_CODE_REGEX.test(val),
        'Use 3–20 uppercase letters, numbers, hyphens, or underscores.'
      )
      .refine(
        (val) => !normalizedExisting.has(val),
        'This company code is already in use. Choose a unique code.'
      ),
    legalBusinessName: z.string().trim().min(2, 'Legal business name is required.'),
    businessType: z.string().trim().min(2, 'Business type is required.'),
    businessDescription: z.string().trim().max(500, 'Description must be 500 characters or fewer.').optional(),
    logoUrl: optionalUrlSchema,
    contact: companyContactSchema,
    address: companyAddressSchema,
    gst: companyGstSchema,
    settings: companySettingsSchema,
  });
}

export type CompanyFormValues = z.infer<ReturnType<typeof createCompanyFormSchema>>;

export const editCompanyFormSchema = z.object({
  companyName: z.string().trim().min(2, 'Company name is required.'),
  legalBusinessName: z.string().trim().min(2, 'Legal business name is required.'),
  businessType: z.string().trim().min(2, 'Business type is required.'),
  businessDescription: z.string().trim().max(500, 'Description must be 500 characters or fewer.').optional(),
  logoUrl: optionalUrlSchema,
  contact: companyContactSchema,
  address: companyAddressSchema,
  gst: companyGstSchema,
  settings: companySettingsSchema.omit({ status: true }),
});

export type EditCompanyFormValues = z.infer<typeof editCompanyFormSchema>;