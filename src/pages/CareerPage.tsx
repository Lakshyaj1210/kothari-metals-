import { Briefcase, Compass, Layers, Mail, TrendingUp } from 'lucide-react';
import { company } from '../data/company';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';

const pillars = [
  {
    icon: TrendingUp,
    title: 'Personal Growth',
    description:
      'Build deep domain expertise in global commodity sourcing, pricing, logistics, and industrial account management.',
  },
  {
    icon: Compass,
    title: 'Ownership Culture',
    description:
      'Work in an organization exclusively owned by management and active employees, where initiative and accountability matter.',
  },
  {
    icon: Layers,
    title: 'Hands-On Learning',
    description:
      'Gain practical exposure across international trade, port operations, inventory planning, finance, and regional sales.',
  },
];

export default function CareerPage() {
  return (
    <>
      <SeoHead
        title="Careers"
        description="Build a growth-oriented career in commodity trading, sales, logistics, finance, and operations at Kothari Metals Limited."
        path="/career"
      />

      <Section variant="dark" className="!py-16 md:!py-20">
        <div className="rise-wrap">
          <span
            style={{ '--i': 0 } as React.CSSProperties}
            className="rise block text-xs font-bold uppercase tracking-widest text-amber-400"
          >
            Join Our Team
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1
            style={{ '--i': 1 } as React.CSSProperties}
            className="rise font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            Careers at Kothari Metals
          </h1>
        </div>
        <div className="rise-wrap mt-4">
          <p
            style={{ '--i': 2 } as React.CSSProperties}
            className="rise max-w-2xl text-base leading-relaxed text-slate-300"
          >
            Kothari Metals offers growth-oriented careers in commodity trading, B2B sales,
            logistics, finance, and operations across our Kolkata Head Office and regional branches.
          </p>
        </div>
      </Section>

      {/* Why Work With Us */}
      <Section variant="light">
        <Reveal>
          <h2 className="font-heading text-3xl font-bold text-navy-900">Why Work With Us</h2>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-bold text-navy-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Open Roles Empty State + Apply CTA */}
        <Reveal delay={0.1}>
          <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[var(--shadow-card)] md:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-light text-navy-900">
              <Briefcase className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-heading text-2xl font-bold text-navy-900">
              Current Openings
            </h2>
            <p className="mt-2 text-base font-medium text-slate-600">
              No openings listed right now
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              We are always pleased to hear from motivated professionals in metals trading,
              industrial sales, supply chain, and finance. Send your resume to our HR desk.
            </p>
            <div className="mt-6">
              <Button
                href={`mailto:${company.headOffice.hrEmail}?subject=${encodeURIComponent(
                  'Career Application — Kothari Metals Limited',
                )}`}
                variant="primary"
                size="lg"
              >
                <Mail className="h-4 w-4" />
                Apply via {company.headOffice.hrEmail}
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
