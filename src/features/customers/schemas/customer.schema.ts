import { z } from 'zod';
import { PIN_CODE_REGEX } from '@/features/companies/constants/company.constants';
import { isValidEmail, isValidMobile } from '@/features/auth/utils/auth.utils';

const optionalMobileSchema = z
  .string()
  .trim()
  .optional()
  .refine((val) => !val || isValidMobile(val), 'Enter a valid alternate mobile number.');

const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .refine((val) => !val || isValidEmail(val), 'Enter a valid email address.');

export const customerAddressSchema = z.object({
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

export const companyAssignmentItemSchema = z.object({
  companyId: z.string().trim().min(1, 'Company selection is required.'),
  companyCustomerCode: z.string().trim().min(1, 'Company customer ID is required.'),
  accountStatus: z.enum(['ACTIVE', 'INACTIVE']),
  openingBalance: z
    .number({ message: 'Enter a valid opening balance.' })
    .finite('Enter a valid opening balance.')
    .min(-100000000, 'Opening balance is out of range.')
    .max(100000000, 'Opening balance is out of range.'),
  creditLimit: z
    .number({ message: 'Enter a valid credit limit.' })
    .finite('Enter a valid credit limit.')
    .min(0, 'Credit limit cannot be negative.')
    .max(100000000, 'Credit limit is out of range.'),
  paymentTerms: z.enum(['NET_15', 'NET_30', 'NET_45', 'NET_60', 'DUE_ON_RECEIPT']),
});

export const customerBaseProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.'),
    mobile: z
      .string()
      .trim()
      .min(1, 'Mobile number is required.')
      .refine(isValidMobile, 'Enter a valid mobile number.'),
    alternateMobile: optionalMobileSchema,
    email: optionalEmailSchema,
    customerType: z.enum(['INDIVIDUAL', 'BUSINESS']),
    globalStatus: z.enum(['ACTIVE', 'INACTIVE']),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.').optional(),
    billingAddress: customerAddressSchema,
    shippingSameAsBilling: z.boolean(),
    shippingAddress: customerAddressSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.shippingSameAsBilling) {
      const checked = customerAddressSchema.safeParse(data.shippingAddress);
      if (!checked.success) {
        for (const issue of checked.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['shippingAddress', ...issue.path],
            message: issue.message,
          });
        }
      }
    }
  });

export const createCustomerFormSchema = customerBaseProfileSchema.extend({
  companyAssignments: z
    .array(companyAssignmentItemSchema)
    .min(1, 'Assign at least one active company.')
    .superRefine((assignments, ctx) => {
      const seen = new Set<string>();
      assignments.forEach((item, index) => {
        if (seen.has(item.companyId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [index, 'companyId'],
            message: 'Duplicate company association is not allowed.',
          });
        }
        seen.add(item.companyId);
      });
    }),
});

export type CreateCustomerFormValues = z.infer<typeof createCustomerFormSchema>;
export type EditCustomerFormValues = z.infer<typeof customerBaseProfileSchema>;

export const manageCompanyAssociationSchema = z.object({
  companyId: z.string().trim().min(1, 'Select an active company.'),
  companyCustomerCode: z.string().trim().optional(),
  accountStatus: z.enum(['ACTIVE', 'INACTIVE']),
  openingBalance: z
    .number({ message: 'Enter a valid opening balance.' })
    .finite('Enter a valid opening balance.')
    .min(-100000000, 'Opening balance is out of range.')
    .max(100000000, 'Opening balance is out of range.'),
  creditLimit: z
    .number({ message: 'Enter a valid credit limit.' })
    .finite('Enter a valid credit limit.')
    .min(0, 'Credit limit must be 0 or greater.')
    .max(100000000, 'Credit limit is out of range.'),
  paymentTerms: z.enum(['NET_15', 'NET_30', 'NET_45', 'NET_60', 'DUE_ON_RECEIPT']),
});

export type ManageCompanyAssociationFormValues = z.infer<typeof manageCompanyAssociationSchema>;
