import { z } from 'zod';

export const createLedgerAdjustmentSchema = z.object({
  companyId: z.string().trim().min(1, 'Company is required.'),
  customerId: z.string().trim().min(1, 'Customer is required.'),
  customerCompanyAccountId: z
    .string()
    .trim()
    .min(1, 'Customer-company ledger account is required.'),
  transactionDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  adjustmentType: z.enum(['DEBIT_ADJUSTMENT', 'CREDIT_ADJUSTMENT']),
   amount: z
    .number({ message: 'Amount must be a valid number.' })
    .finite('Amount must be a valid number.')
    .gt(0, 'Adjustment amount must be greater than zero.')
    .max(100_000_000, 'Amount exceeds supported limit.'),

  reason: z
    .string()
    .trim()
    .min(5, 'Provide a clear reason (at least 5 characters) for the audit trail.')
    .max(400, 'Reason must be 400 characters or fewer.'),
  referenceNumber: z.string().trim().max(64).optional(),
  createdBy: z.string().trim().max(100).optional(),
});

export type CreateLedgerAdjustmentFormValues = z.infer<typeof createLedgerAdjustmentSchema>;
