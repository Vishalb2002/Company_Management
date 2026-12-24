import { formatCompanyDate } from '@/features/companies/utils/company.utils';
import { CompanyStatusBadge } from '@/features/companies/components/CompanyStatusBadge';
import type { CompanyRecord } from '@/features/companies/types/company.types';

function DetailRow({ label, value, mono = false }: { label: string; value?: string; mono?: boolean }) {
  return (
    <div className="space-y-1 text-left">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd
        className={`text-sm text-slate-900 ${
          mono ? 'font-mono text-xs font-medium' : 'font-medium'
        }`}
      >
        {value && value.trim().length > 0 ? value : '—'}
      </dd>
    </div>
  );
}

export function CompanyDetailsCard({ company }: { company: CompanyRecord }) {
  const addressParts = [
    company.address.addressLine1,
    company.address.addressLine2,
    company.address.city,
    company.address.district,
    company.address.state,
    company.address.pinCode,
    company.address.country,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Section A: Basic Information */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">A. Basic Information</h2>
          <CompanyStatusBadge status={company.settings.status} />
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailRow label="Company ID (Read-Only)" value={company.companyId} mono />
          <DetailRow label="Company Code (Read-Only)" value={company.companyCode} mono />
          <DetailRow label="Company Name" value={company.companyName} />
          <DetailRow label="Legal Business Name" value={company.legalBusinessName} />
          <DetailRow label="Business Type" value={company.businessType} />
          <DetailRow label="Created On" value={formatCompanyDate(company.createdAt)} />
        </dl>
        {company.businessDescription && (
          <div className="mt-4 border-t border-slate-100 pt-4 text-left">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Business Description
            </dt>
            <dd className="mt-1 text-sm text-slate-700">{company.businessDescription}</dd>
          </div>
        )}
      </section>

      {/* Section B & C: Contact & Address */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-left text-sm font-semibold text-slate-900">
            B. Contact Information
          </h2>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailRow
              label="Primary Contact Person"
              value={company.contact.primaryContactPerson}
            />
            <DetailRow label="Mobile Number" value={company.contact.mobileNumber} />
            <DetailRow label="Email Address" value={company.contact.email} />
            <DetailRow
              label="Alternate Contact"
              value={company.contact.alternateContactNumber}
            />
            <DetailRow label="Website" value={company.contact.website} />
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-left text-sm font-semibold text-slate-900">
            C. Business Address
          </h2>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailRow label="Address Line 1" value={company.address.addressLine1} />
            <DetailRow label="Address Line 2" value={company.address.addressLine2} />
            <DetailRow label="City / District" value={`${company.address.city}, ${company.address.district}`} />
            <DetailRow label="State & PIN" value={`${company.address.state} - ${company.address.pinCode}`} />
            <DetailRow label="Country" value={company.address.country} />
            <DetailRow label="Formatted Address" value={addressParts.join(', ')} />
          </dl>
        </section>
      </div>

      {/* Section D & E: GST Configuration & Settings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-left text-sm font-semibold text-slate-900">
            D. GST Configuration
          </h2>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailRow
              label="GST Registered"
              value={company.gst.gstRegistered ? 'Yes' : 'No (Non-GST)'}
            />
            <DetailRow
              label="GSTIN"
              value={company.gst.gstRegistered ? company.gst.gstin : 'Not Applicable'}
              mono={company.gst.gstRegistered}
            />
            <DetailRow label="Registration Type" value={company.gst.gstRegistrationType} />
            <DetailRow label="State of Registration" value={company.gst.stateOfRegistration} />
            <DetailRow
              label="Default GST Invoice Pref."
              value={company.gst.defaultGstInvoicePreference ? 'Enabled' : 'Disabled'}
            />
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <h2 className="mb-4 border-b border-slate-100 pb-3 text-left text-sm font-semibold text-slate-900">
            E. Company Settings
          </h2>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailRow label="Lifecycle Status" value={company.settings.status} />
            <DetailRow label="Financial Year Start" value={company.settings.financialYearStart} />
            <DetailRow label="Default Currency" value={company.settings.defaultCurrency} />
            <DetailRow label="Invoice Prefix" value={company.settings.invoicePrefix} mono />
            <DetailRow
              label="Numbering Preference"
              value={company.settings.invoiceNumberingPreference}
            />
          </dl>
        </section>
      </div>
    </div>
  );
}