import { z } from 'zod';

export const invoiceLineItemSchema = z
  .object({
    id: z.string().min(1),
    description: z.string().trim().min(1, 'Item description is required.'),
    hsnSacCode: z.string().trim().max(20).optional(),
    quantity: z
      .number({ message: 'Quantity must be a valid number.' })
      .finite('Quantity must be a valid number.')
      .gt(0, 'Quantity must be greater than 0.'),
    unit: z.string().trim().min(1, 'Unit is required.'),
    rate: z
      .number({ message: 'Rate must be a valid number.' })
      .finite('Rate must be a valid number.')
      .min(0, 'Rate cannot be negative.'),
    discountType: z.enum(['PERCENTAGE', 'FIXED']),
    discountValue: z
      .number({ message: 'Discount must be a valid number.' })
      .finite('Discount must be a valid number.')
      .min(0, 'Discount cannot be negative.'),
    taxRate: z
      .number({ message: 'Tax rate must be a valid number.' })
      .finite('Tax rate must be a valid number.')
      .min(0, 'Tax rate cannot be negative.')
      .max(100, 'Tax rate cannot exceed 100%.'),
  })
  .superRefine((item, ctx) => {
    if (item.discountType === 'PERCENTAGE' && item.discountValue > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountValue'],
        message: 'Percentage discount cannot exceed 100%.',
      });
    }
  });

export const createInvoiceFormSchema = z.object({
  companyId: z.string().trim().min(1, 'Select an active company.'),
  customerId: z.string().trim().min(1, 'Select a customer associated with this company.'),
  invoiceDate: z.string().trim().min(1, 'Invoice date is required.'),
  dueDate: z.string().trim().min(1, 'Due date is required.'),
  invoiceType: z.enum(['GST', 'NON_GST']),
  placeOfSupply: z.string().trim().min(1, 'Place of supply is required.'),
  referenceNumber: z.string().trim().max(50).optional(),
  purchaseOrderNumber: z.string().trim().max(50).optional(),
  notes: z.string().trim().max(600).optional(),
  termsAndConditions: z.string().trim().max(600).optional(),
  items: z.array(invoiceLineItemSchema).min(1, 'Add at least one invoice line item.'),
});

export type CreateInvoiceFormValues = z.infer<typeof createInvoiceFormSchema>;

export const editDraftInvoiceFormSchema = createInvoiceFormSchema.omit({ companyId: true });
export type EditDraftInvoiceFormValues = z.infer<typeof editDraftInvoiceFormSchema>;
