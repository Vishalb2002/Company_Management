import type {
  CalculatedLineItem,
  InvoiceLifecycleStatus,
  InvoiceLineItemInput,
  InvoiceRecord,
  InvoiceTotalsSummary,
  InvoiceType,
} from '@/features/invoices/types/invoice.types';

const SCALE = 10000; // 4-decimal intermediate precision before 2-decimal currency rounding

function toScaledInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * SCALE);
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateLineItem(params: {
  item: InvoiceLineItemInput;
  invoiceType: InvoiceType;
  isIntraStateGst: boolean;
}): CalculatedLineItem {
  const { item, invoiceType, isIntraStateGst } = params;
  const qtyScaled = Math.max(0, toScaledInt(item.quantity));
  const rateScaled = Math.max(0, toScaledInt(item.rate));

  // qtyScaled * rateScaled has factor SCALE^2 -> divide by SCALE to keep 4-decimal scale
  const grossScaled = Math.round((qtyScaled * rateScaled) / SCALE);

  let discountScaled = 0;
  if (item.discountType === 'PERCENTAGE') {
    const clampedPct = Math.min(100, Math.max(0, item.discountValue));
    discountScaled = Math.round((grossScaled * toScaledInt(clampedPct)) / (100 * SCALE));
  } else {
    const fixedScaled = Math.max(0, toScaledInt(item.discountValue));
    discountScaled = Math.min(grossScaled, fixedScaled);
  }

  const taxableScaled = Math.max(0, grossScaled - discountScaled);

  let taxScaled = 0;
  let cgstScaled = 0;
  let sgstScaled = 0;
  let igstScaled = 0;

  if (invoiceType === 'GST') {
    const ratePct = Math.max(0, item.taxRate);
    taxScaled = Math.round((taxableScaled * toScaledInt(ratePct)) / (100 * SCALE));

    if (isIntraStateGst) {
      cgstScaled = Math.round(taxScaled / 2);
      sgstScaled = taxScaled - cgstScaled;
    } else {
      igstScaled = taxScaled;
    }
  }

  const lineTotalScaled = taxableScaled + taxScaled;

  return {
    ...item,
    quantity: roundCurrency(qtyScaled / SCALE),
    rate: roundCurrency(rateScaled / SCALE),
    discountValue: roundCurrency(toScaledInt(item.discountValue) / SCALE),
    taxRate: invoiceType === 'GST' ? roundCurrency(item.taxRate) : 0,
    grossAmount: roundCurrency(grossScaled / SCALE),
    discountAmount: roundCurrency(discountScaled / SCALE),
    taxableAmount: roundCurrency(taxableScaled / SCALE),
    taxAmount: roundCurrency(taxScaled / SCALE),
    cgstAmount: roundCurrency(cgstScaled / SCALE),
    sgstAmount: roundCurrency(sgstScaled / SCALE),
    igstAmount: roundCurrency(igstScaled / SCALE),
    lineTotal: roundCurrency(lineTotalScaled / SCALE),
  };
}

export function calculateInvoiceBreakdown(params: {
  items: InvoiceLineItemInput[];
  invoiceType: InvoiceType;
  companyStateOfRegistration: string;
  placeOfSupply: string;
}): {
  lineItems: CalculatedLineItem[];
  totals: InvoiceTotalsSummary;
  isIntraStateGst: boolean;
} {
  const normalizedCompanyState = params.companyStateOfRegistration.trim().toLowerCase();
  const normalizedSupplyState = params.placeOfSupply.trim().toLowerCase();
  const isIntraStateGst =
    params.invoiceType === 'GST' &&
    Boolean(normalizedCompanyState) &&
    normalizedCompanyState === normalizedSupplyState;

  const lineItems = params.items.map((item) =>
    calculateLineItem({
      item,
      invoiceType: params.invoiceType,
      isIntraStateGst,
    })
  );

  let subtotal = 0;
  let totalDiscount = 0;
  let totalTaxableValue = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let totalTax = 0;
  let grandTotal = 0;

  for (const line of lineItems) {
    subtotal = roundCurrency(subtotal + line.grossAmount);
    totalDiscount = roundCurrency(totalDiscount + line.discountAmount);
    totalTaxableValue = roundCurrency(totalTaxableValue + line.taxableAmount);
    cgstTotal = roundCurrency(cgstTotal + line.cgstAmount);
    sgstTotal = roundCurrency(sgstTotal + line.sgstAmount);
    igstTotal = roundCurrency(igstTotal + line.igstAmount);
    totalTax = roundCurrency(totalTax + line.taxAmount);
    grandTotal = roundCurrency(grandTotal + line.lineTotal);
  }

  return {
    lineItems,
    totals: {
      subtotal,
      totalDiscount,
      totalTaxableValue,
      cgstTotal,
      sgstTotal,
      igstTotal,
      totalTax,
      grandTotal,
    },
    isIntraStateGst,
  };
}

export function deriveInvoiceLifecycleStatus(
  record: Pick<InvoiceRecord, 'recordStatus' | 'totals' | 'demoPaidAmount' | 'dueDate'>,
  referenceDate: Date = new Date()
): { balanceDue: number; effectiveStatus: InvoiceLifecycleStatus } {
  const grandTotal = roundCurrency(record.totals.grandTotal);
  const paid = roundCurrency(Math.max(0, record.demoPaidAmount));
  const balanceDue = roundCurrency(Math.max(0, grandTotal - paid));

  if (record.recordStatus === 'CANCELLED') {
    return { balanceDue, effectiveStatus: 'CANCELLED' };
  }

  if (record.recordStatus === 'DRAFT') {
    return { balanceDue, effectiveStatus: 'DRAFT' };
  }

  if (grandTotal > 0 && balanceDue <= 0) {
    return { balanceDue: 0, effectiveStatus: 'PAID' };
  }

  const due = new Date(`${record.dueDate}T23:59:59`);
  const isOverdue = !Number.isNaN(due.getTime()) && referenceDate.getTime() > due.getTime() && balanceDue > 0;

  if (isOverdue) {
    return { balanceDue, effectiveStatus: 'OVERDUE' };
  }

  if (paid > 0 && balanceDue > 0) {
    return { balanceDue, effectiveStatus: 'PARTIALLY_PAID' };
  }

  return { balanceDue, effectiveStatus: 'ISSUED' };
}

export function formatInvoiceNumber(params: {
  companyCode: string;
  invoicePrefix?: string;
  numberingPreference: 'YEARLY_RESET' | 'CONTINUOUS' | 'MONTHLY_RESET';
  sequence: number;
  invoiceDate: string;
}): string {
  const prefix = (params.invoicePrefix?.trim() || params.companyCode.trim()).toUpperCase();
  const seqPadded = String(Math.max(1, params.sequence)).padStart(4, '0');
  const date = new Date(params.invoiceDate);
  const year = Number.isNaN(date.getTime()) ? new Date().getFullYear() : date.getFullYear();
  const month = Number.isNaN(date.getTime())
    ? String(new Date().getMonth() + 1).padStart(2, '0')
    : String(date.getMonth() + 1).padStart(2, '0');

  if (params.numberingPreference === 'MONTHLY_RESET') {
    return `${prefix}-${year}${month}-${seqPadded}`;
  }
  if (params.numberingPreference === 'CONTINUOUS') {
    return `${prefix}-INV-${seqPadded}`;
  }
  // YEARLY_RESET (default)
  return `${prefix}-${year}-${seqPadded}`;
}