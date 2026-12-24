import { formatDisplayDate } from '@/features/dashboard/utils/dashboard.utils';
import { CUSTOMER_CODE_CONFIG } from '@/features/customers/constants/customer.constants';
import type {
  CompanyAccountStatus,
  CustomerAddress,
  CustomerCompanyAccount,
  CustomerConsolidatedOverview,
  CustomerType,
  GlobalCustomerStatus,
  PaymentTermsOption,
} from '@/features/customers/types/customer.types';

export function formatGlobalCustomerCode(sequenceNumber: number): string {
  const padded = String(Math.max(1, sequenceNumber)).padStart(
    CUSTOMER_CODE_CONFIG.globalPadLength,
    '0'
  );
  return `${CUSTOMER_CODE_CONFIG.globalPrefix}-${padded}`;
}

export function formatCompanyCustomerCode(companyCode: string, sequenceNumber: number): string {
  const cleanCode = companyCode.trim().toUpperCase();
  const padded = String(Math.max(1, sequenceNumber)).padStart(
    CUSTOMER_CODE_CONFIG.companyPadLength,
    '0'
  );
  return `${cleanCode}-${CUSTOMER_CODE_CONFIG.companySegment}-${padded}`;
}

export function formatCustomerDate(isoDate: string): string {
  return formatDisplayDate(isoDate);
}

export function formatPaymentTerms(terms: PaymentTermsOption): string {
  const labels: Record<PaymentTermsOption, string> = {
    DUE_ON_RECEIPT: 'Due on Receipt',
    NET_15: 'Net 15 Days',
    NET_30: 'Net 30 Days',
    NET_45: 'Net 45 Days',
    NET_60: 'Net 60 Days',
  };
  return labels[terms] ?? terms;
}

export function formatCustomerType(type: CustomerType): string {
  return type === 'BUSINESS' ? 'Business' : 'Individual';
}

export function getGlobalStatusBadge(status: GlobalCustomerStatus): {
  label: string;
  className: string;
} {
  if (status === 'ACTIVE') {
    return {
      label: 'Active',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }
  return {
    label: 'Inactive',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
  };
}

export function getCompanyAccountStatusBadge(status: CompanyAccountStatus): {
  label: string;
  className: string;
} {
  if (status === 'ACTIVE') {
    return {
      label: 'Active Account',
      className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    };
  }
  return {
    label: 'Inactive Account',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  };
}

export function formatAddressSummary(address: CustomerAddress): string {
  const parts = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.district,
    address.state,
    address.pinCode,
    address.country,
  ].filter((part): part is string => Boolean(part && part.trim().length > 0));
  return parts.join(', ');
}

export function computeConsolidatedOverview(
  associations: CustomerCompanyAccount[]
): CustomerConsolidatedOverview {
  return associations.reduce<CustomerConsolidatedOverview>(
    (acc, item) => {
      acc.associatedCompanyCount += 1;
      if (item.accountStatus === 'ACTIVE') {
        acc.activeAssociationCount += 1;
      }
      acc.totalOpeningBalance += item.openingBalance;
      acc.consolidatedOutstanding += item.outstandingAmount;
      acc.totalCreditLimit += item.creditLimit;
      return acc;
    },
    {
      associatedCompanyCount: 0,
      activeAssociationCount: 0,
      totalOpeningBalance: 0,
      consolidatedOutstanding: 0,
      totalCreditLimit: 0,
    }
  );
}