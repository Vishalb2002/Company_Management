import { z } from 'zod';

export const recordPaymentSchema = z
  .object({
    companyId: z.string().trim().min(1, 'Select an active company.'),
    customerId: z.string().trim().min(1, 'Select a customer.'),
    invoiceId: z.string().trim().min(1, 'Select an eligible invoice.'),
    paymentDate: z.string().trim().min(1, 'Payment date is required.'),
       amount: z
      .number({ message: 'Enter a valid amount.' })
      .finite('Enter a valid amount.')
      .gt(0, 'Payment amount must be greater than zero.'),
    method: z.enum(['CASH', 'BANK_TRANSFER', 'UPI', 'QR_SIMULATED', 'CHEQUE', 'OTHER']),
    paymentReference: z.string().trim().max(80).optional(),
    receivedBy: z.string().trim().min(1, 'Received by is required.'),
    notes: z.string().trim().max(500).optional(),
    methodDetails: z.object({
      bankName: z.string().trim().max(100).optional(),
      transactionReference: z.string().trim().max(100).optional(),
      accountSummary: z.string().trim().max(100).optional(),
      upiTransactionId: z.string().trim().max(100).optional(),
      payerUpiId: z.string().trim().max(100).optional(),
      qrPayload: z.string().trim().max(300).optional(),
      simulatedReference: z.string().trim().max(100).optional(),
      chequeNumber: z.string().trim().max(40).optional(),
      chequeBankName: z.string().trim().max(100).optional(),
      chequeDate: z.string().optional(),
      expectedClearanceDate: z.string().optional(),
      chequeStatus: z.enum(['PENDING', 'CLEARED', 'BOUNCED']).optional(),
      otherDescription: z.string().trim().max(150).optional(),
      otherReference: z.string().trim().max(100).optional(),
    }),
  })
  .superRefine((val, ctx) => {
    if (val.method === 'CHEQUE' && !val.methodDetails.chequeNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['methodDetails', 'chequeNumber'],
        message: 'Cheque number is required for cheque payments.',
      });
    }
    if (val.method === 'UPI' && !val.methodDetails.upiTransactionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['methodDetails', 'upiTransactionId'],
        message: 'UPI transaction ID is required.',
      });
    }
    if (val.method === 'BANK_TRANSFER' && !val.methodDetails.transactionReference) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['methodDetails', 'transactionReference'],
        message: 'Bank transaction reference is required.',
      });
    }
  });

export type RecordPaymentFormValues = z.infer<typeof recordPaymentSchema>;