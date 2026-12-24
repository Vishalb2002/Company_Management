import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { PAYMENT_ROUTES } from '@/features/payments/constants/payment.constants';
import { usePayments } from '@/features/payments/hooks/usePayments';
import { useRecordPayment } from '@/features/payments/hooks/usePaymentMutations';
import { getPaymentService } from '@/features/payments/services/payment.adapter';
import { syncInvoicePaymentSummary } from '@/features/payments/utils/payment-invoice-sync';
import { PaymentForm } from '@/features/payments/components/PaymentForm';
import type { CompanyAssociatedCustomerOption } from '@/features/payments/components/PaymentCustomerSelector';
import type { EligibleInvoiceOption } from '@/features/payments/components/PaymentInvoiceSelector';
import type { CompanyPaymentConfig, RecordPaymentPayload } from '@/features/payments/types/payment.types';
import { useCompanies } from '@/features/companies/hooks/useCompanies';
import { useCustomers } from '@/features/customers/hooks/useCustomers';
import { useInvoices } from '@/features/invoices/hooks/useInvoices';

export function RecordPaymentPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: companies = [] } = useCompanies();
  const { data: customers = [] } = useCustomers();
  const { data: invoices = [] } = useInvoices();
  const { data: allPayments = [] } = usePayments();
  const recordPaymentMutation = useRecordPayment();

  const [serverError, setServerError] = useState<string | null>(null);
  const [configsByCompany, setConfigsByCompany] = useState<Record<string, CompanyPaymentConfig>>(
    {}
  );

  useEffect(() => {
    let active = true;
    const loadConfigs = async () => {
      const entries = await Promise.all(
        companies.map(async (c) => {
          const cfg = await getPaymentService().getCompanyPaymentConfig(c.companyId);
          return [c.companyId, cfg] as const;
        })
      );
      if (active) {
        setConfigsByCompany(Object.fromEntries(entries));
      }
    };
    if (companies.length > 0) {
      void loadConfigs();
    }
    return () => {
      active = false;
    };
  }, [companies]);

  const companyOptions = useMemo(
    () =>
      companies.map((c) => ({
        companyId: c.companyId,
        companyName: c.companyName,
        companyCode: c.companyCode,
        gstin: c.gstRegistration?.gstin,
        isActive: c.settings.status === 'ACTIVE',
        currency: c.settings.defaultCurrency || 'INR',
      })),
    [companies]
  );

  const getCustomersForCompany = useCallback(
    (companyId: string): CompanyAssociatedCustomerOption[] => {
      return customers
        .map((cust) => {
          const assoc = cust.associatedCompanies.find((a) => a.companyId === companyId);
          if (!assoc) return null;
          return {
            customerId: cust.id,
            customerCode: cust.customerCode,
            companyCustomerCode: assoc.companyCustomerCode,
            fullName: cust.fullName,
            mobile: cust.phone,
          };
        })
        .filter((item): item is CompanyAssociatedCustomerOption => item !== null);
    },
    [customers]
  );

  const getEligibleInvoices = useCallback(
    (companyId: string, customerId: string): EligibleInvoiceOption[] => {
      return invoices
        .filter(
          (inv) =>
            inv.companyId === companyId &&
            inv.customerId === customerId &&
            inv.recordStatus === 'ISSUED' &&
            inv.effectiveStatus !== 'CANCELLED' &&
            inv.effectiveStatus !== 'PAID' &&
            inv.balanceDue > 0.005
        )
        .map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          invoiceDate: inv.invoiceDate,
          grandTotal: inv.totals.grandTotal,
          paidAmount: inv.paidAmount,
          balanceDue: inv.balanceDue,
          statusLabel: inv.effectiveStatus,
          currency: inv.currency || 'INR',
        }));
    },
    [invoices]
  );

  const getCompanyConfig = useCallback(
    (companyId: string) => configsByCompany[companyId],
    [configsByCompany]
  );

  const handleSubmit = async (payload: RecordPaymentPayload) => {
    setServerError(null);
    try {
      const created = await recordPaymentMutation.mutateAsync(payload);
      const latestPayments = await getPaymentService().getPayments();
      await syncInvoicePaymentSummary(created.invoiceId, latestPayments);
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      navigate(PAYMENT_ROUTES.details(created.id), { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to record payment. Please check details.'
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={PAYMENT_ROUTES.list}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Payments</span>
        </Link>
        <span className="text-[11px] text-slate-400">
          {allPayments.length} total payment record(s) in system
        </span>
      </div>

      <div className="text-left">
        <h1 className="text-lg font-bold text-slate-900">Record New Payment</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Select a company, associated customer, and eligible open invoice. Partial payments are
          supported up to the remaining balance.
        </p>
      </div>

      <PaymentForm
        companies={companyOptions}
        getCustomersForCompany={getCustomersForCompany}
        getEligibleInvoices={getEligibleInvoices}
        getCompanyConfig={getCompanyConfig}
        isSubmitting={recordPaymentMutation.isPending}
        serverError={serverError}
        onSubmit={handleSubmit}
      />
    </div>
  );
}