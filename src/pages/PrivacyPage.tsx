import { company, SHOW_LEGAL_TEMPLATE_NOTICE } from '../data/company';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';

// TODO(legal): review and finalize Privacy Policy copy with Kothari Metals legal/management team.
export default function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description={`Privacy Policy for ${company.name}.`}
        path="/privacy"
      />
      <Section variant="light">
        <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          {SHOW_LEGAL_TEMPLATE_NOTICE && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-800">
              Note: This is a standard template — to be reviewed and finalised by {company.name}.
            </div>
          )}
          <h1 className="font-heading text-3xl font-bold text-navy-900">Privacy Policy</h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {company.name} respects your privacy and is committed to protecting personal and
            business information shared through this website.
          </p>
          <h2 className="font-heading text-xl font-bold text-navy-900">1. Information Collected</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            When you submit an enquiry or contact form, we collect your name, phone number, email
            address, company name, and product requirements solely to respond to your commercial
            request.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            Enquiry details submitted through our website are sent by email to our sales team
            through an email delivery service and used only to respond to your request.
          </p>
          <h2 className="font-heading text-xl font-bold text-navy-900">2. Use of Information</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Information provided is used exclusively by our sales and regional branch teams to
            prepare quotations, coordinate deliveries, and answer enquiries. We do not sell or rent
            your data to third parties.
          </p>
          <h2 className="font-heading text-xl font-bold text-navy-900">3. Contact</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            For questions regarding this policy, please contact{' '}
            <a href={`mailto:${company.headOffice.salesEmail}`} className="font-semibold underline">
              {company.headOffice.salesEmail}
            </a>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
