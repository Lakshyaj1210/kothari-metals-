import {
  ArrowRight,
  Car,
  Cog,
  Download,
  Factory,
  Flame,
  Layers,
  Shield,
} from 'lucide-react';
import { company } from '../data/company';
import { industries } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { AnimatedHeading } from '../components/AnimatedHeading';
import { Button } from '../components/Button';
import { HeroSection } from '../components/HeroSection';
import { HelixShowcase } from '../components/HelixShowcase';
import { StatCounter } from '../components/StatCounter';
import { Marquee } from '../components/Marquee';
import { SafeImage } from '../components/SafeImage';

const iconMap = {
  Car,
  Cog,
  Shield,
  Flame,
  Layers,
  Factory,
};

export default function HomePage() {
  return (
    <>
      <SeoHead
        title={`${company.name} — ${company.tagline}`}
        description={company.heroSubline}
        path="/"
        includeOrgSchema
      />

      {/* 1. Cinematic Hero Section */}
      <HeroSection />

      {/* 2. Stats Strip (slides cleanly over hero) */}
      <Section
        id="stats-strip"
        variant="dark"
        className="relative z-10 border-t border-white/10 !py-12 shadow-[0_-24px_60px_rgba(4,10,22,0.55)]"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {company.stats.map((stat) => (
            <StatCounter
              key={stat.id}
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              label={stat.label}
              detail={stat.detail}
              useGrouping={stat.useGrouping}
            />
          ))}
        </div>
      </Section>

      {/* 3. 3D Spiral / Helix Product Showcase */}
      <HelixShowcase />

      {/* 4. Creating Value for Our Customer */}
      <Section variant="dark">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Our Economic Role
            </span>
            <AnimatedHeading
              as="h2"
              mode="split"
              text={company.valuePropositionTitle}
              className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl"
            />
            <p className="mt-5 text-lg leading-relaxed text-slate-300">
              {company.valuePropositionText}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button to="/about" variant="primary" size="md">
                Our Story Since 1977
              </Button>
              <Button to="/leadership" variant="outline-light" size="md">
                Leadership &amp; Profile
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {company.values.map((val) => (
                <div
                  key={val.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
                >
                  <h3 className="font-heading text-lg font-bold text-amber-400">
                    {val.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 5. Industries Served */}
      <Section variant="light">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Sectors We Power
            </span>
            <AnimatedHeading
              as="h2"
              mode="split"
              text="Industries Served"
              className="mt-2 font-heading text-3xl font-bold text-navy-900 sm:text-4xl"
            />
            <p className="mt-3 text-base text-slate-600">
              Supplying high-grade raw materials to India’s core manufacturing, metallurgical, and
              engineering enterprises.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind, idx) => {
            const Icon = iconMap[ind.iconName];
            return (
              <Reveal key={ind.id} delay={idx * 0.05}>
                <div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amber-400 transition-colors group-hover:bg-amber-500 group-hover:text-navy-950">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
                    {ind.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {ind.shortDesc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* 6. Trusted by Banking Partners Marquee */}
      <Section variant="white" className="border-t border-slate-200 !py-14">
        <Reveal>
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-500">
            Trusted by Leading Banking Partners
          </p>
        </Reveal>
        <div className="mt-6">
          <Marquee
            items={company.bankers.map((bank) => (
              <div
                key={bank.name}
                className="flex h-16 min-w-[170px] items-center justify-center rounded-2xl border border-slate-200 bg-surface-light px-6 py-3"
              >
                {bank.logo ? (
                  <SafeImage
                    src={bank.logo}
                    alt={bank.name}
                    fallbackLabel={bank.name}
                    width={110}
                    height={60}
                    className="max-h-9 w-auto object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="font-heading text-sm font-bold tracking-wide text-navy-900">
                    {bank.name}
                  </span>
                )}
              </div>
            ))}
          />
        </div>
      </Section>

      {/* 8. CSR Block */}
      <Section variant="light" className="!py-14">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-[var(--shadow-card)] md:flex-row md:items-center md:p-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Corporate Social Responsibility
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-navy-900 sm:text-3xl">
                Committed to Responsible Growth
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Review Kothari Metals Limited’s Corporate Social Responsibility (CSR) policy
                document outlining our governance and community commitments.
              </p>
            </div>
            {company.csrPolicyAvailable && (
              <Button
                href={company.csrPolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="md"
              >
                <Download className="h-4 w-4" />
                Download CSR Policy (PDF, {company.csrPolicySizeLabel})
              </Button>
            )}
          </div>
        </Reveal>
      </Section>

      {/* 9. Final CTA Banner */}
      <Section variant="dark" className="!py-16">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                Need Reliable Non-Ferrous &amp; Ferro Alloy Supply?
              </h2>
              <p className="mt-2 max-w-xl text-base text-slate-300">
                Share your grade, tonnage, and delivery location for a prompt commercial quote from
                our nearest branch.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button to="/enquiry" variant="primary" size="lg" magnetic>
                Request a Quote
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/contact" variant="outline-light" size="lg">
                Contact Branches
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
