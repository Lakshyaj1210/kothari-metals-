import { company, SHOW_LEGAL_TEMPLATE_NOTICE } from '../data/company';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';

// TODO(legal): review and finalize Terms of Use copy with Kothari Metals legal/management team.
export default function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms of Use"
        description={`Terms of Use for ${company.name}.`}
        path="/terms"
      />
      <Section variant="light">
        <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          {SHOW_LEGAL_TEMPLATE_NOTICE && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-800">
              Note: This is a standard template — to be reviewed and finalised by {company.name}.
            </div>
          )}
          <h1 className="font-heading text-3xl font-bold text-navy-900">Terms of Use</h1>
          <p className="text-sm leading-relaxed text-slate-600">
            By accessing this website, you agree to be bound by these Terms of Use and all
            applicable laws of India.
          </p>
          <h2 className="font-heading text-xl font-bold text-navy-900">
            1. Product Information &amp; Specifications
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Chemical compositions, grades, and stock availability listed on this website are for
            general reference. Final commercial terms, tolerances, and Certificates of Analysis are
            governed by formal purchase orders and sales contracts issued by {company.name}.
          </p>
          <h2 className="font-heading text-xl font-bold text-navy-900">2. Intellectual Property</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            All trademarks, logos, and content on this website remain the property of{' '}
            {company.name}.
          </p>
        </div>
      </Section>
    </>
  );
}
