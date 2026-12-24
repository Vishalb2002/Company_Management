import { z } from 'zod';

const MOBILE_REGEX = /^[+]?[\d\s()-]{8,16}$/;

export const staffFormSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.'),
    email: z.string().trim().email('Enter a valid email address.'),
    mobile: z
      .string()
      .trim()
      .regex(MOBILE_REGEX, 'Enter a valid mobile number (8–16 digits).'),
    designation: z.string().trim().max(80).optional(),
    role: z.enum([
      'SUPER_ADMIN',
      'ADMIN',
      'ACCOUNTANT',
      'BILLING_STAFF',
      'PAYMENT_STAFF',
      'VIEWER',
    ]),
    status: z.enum(['ACTIVE', 'INACTIVE', 'INVITATION_PENDING']),
    hasAllCompaniesAccess: z.boolean(),
    assignedCompanyIds: z.array(z.string().trim().min(1)),
  })
  .superRefine((values, ctx) => {
    const isRestrictedRole =
      values.role !== 'SUPER_ADMIN' &&
      (!values.hasAllCompaniesAccess || values.role === 'ACCOUNTANT' || values.role === 'BILLING_STAFF' || values.role === 'PAYMENT_STAFF' || values.role === 'VIEWER');

    if (values.role === 'SUPER_ADMIN') {
      return;
    }

    if (!values.hasAllCompaniesAccess && values.assignedCompanyIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['assignedCompanyIds'],
        message: 'Assign at least one company for company-restricted staff accounts.',
      });
    }

    if (isRestrictedRole && values.hasAllCompaniesAccess && values.role !== 'ADMIN') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['hasAllCompaniesAccess'],
        message: 'All-company access is restricted to Super Admin and Admin roles.',
      });
    }
  });

export type StaffFormValues = z.infer<typeof staffFormSchema>;
