import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { company } from '../data/company';
import { industries } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { AnimatedHeading } from '../components/AnimatedHeading';
import { OdometerNumber } from '../components/OdometerNumber';
import { Timeline } from '../components/Timeline';
import { Button } from '../components/Button';
import { SafeImage } from '../components/SafeImage';

export default function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="Founded in 1977, Kothari Metals Limited imports and supplies non-ferrous metals and ferro alloys across India with a ₹2,500 Cr turnover."
        path="/about"
      />

      {/* Page Hero */}
      <Section variant="dark" className="!py-16 md:!py-24">
        <div className="rise-wrap">
          <span
            style={{ '--i': 0 } as React.CSSProperties}
            className="rise block text-xs font-bold uppercase tracking-widest text-amber-400"
          >
            Since {company.foundedYear}
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1
            style={{ '--i': 1 } as React.CSSProperties}
            className="rise font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            About Kothari Metals Limited
          </h1>
        </div>
        <div className="rise-wrap mt-4">
          <p
            style={{ '--i': 2 } as React.CSSProperties}
            className="rise max-w-3xl text-lg leading-relaxed text-slate-300"
          >
            {company.aboutCopy.intro}
          </p>
        </div>
      </Section>

      {/* Company Story & Financials */}
      <Section variant="light">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="space-y-5 lg:col-span-7">
            <h2 className="font-heading text-3xl font-bold text-navy-900">
              Our Operations &amp; Portfolio
            </h2>
            <p className="text-base leading-relaxed text-slate-700">
              {company.aboutCopy.portfolio}
            </p>
            <p className="text-base leading-relaxed text-slate-700">
              {company.aboutCopy.team}
            </p>

            <div className="grid gap-4 pt-4 sm:grid-cols-3">
              {company.values.map((val) => (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]"
                >
                  <CheckCircle2 className="h-5 w-5 text-amber-500" />
                  <h3 className="mt-3 font-heading text-base font-bold text-navy-900">
                    {val.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{val.description}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-3xl bg-metallic-navy p-8 text-white shadow-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Financial Strength
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold">Scale &amp; Stability</h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-wider text-slate-300">
                    {company.financials.turnoverLabel} (as on {company.financials.turnoverAsOn})
                  </div>
                  <div className="mt-1 font-heading text-3xl font-bold text-white">
                    <OdometerNumber value={2500} prefix="₹" suffix=" Cr" />
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-wider text-slate-300">
                    {company.financials.estimatedTurnoverLabel}
                  </div>
                  <div className="mt-1 font-heading text-3xl font-bold text-amber-400">
                    <OdometerNumber value={3000} prefix="₹" suffix=" Cr" />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 1977-2027 Timeline */}
      <Section variant="white" className="overflow-x-clip border-y border-slate-200">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Milestones
            </span>
            <AnimatedHeading
              as="h2"
              mode="split"
              text="1977 to Today"
              className="mt-2 font-heading text-3xl font-bold text-navy-900"
            />
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Steady expansion from our Kolkata foundation into a pan-India metals and ferro alloys
              distribution network.
            </p>
          </Reveal>
          <Button to="/presence" variant="secondary" size="md">
            View Branch Network
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-8">
          <Timeline milestones={company.timeline} />
        </div>
      </Section>

      {/* Industries & Bankers */}
      <Section variant="light">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-heading text-2xl font-bold text-navy-900">Industries We Serve</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {industries.map((ind) => (
                <li
                  key={ind.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="font-heading text-sm font-bold text-navy-900">{ind.name}</div>
                  <p className="mt-1 text-xs text-slate-600">{ind.shortDesc}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="font-heading text-2xl font-bold text-navy-900">Banking Partners</h2>
            <p className="mt-2 text-sm text-slate-600">
              Supported by leading domestic and international banking institutions for trade finance
              and working capital.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {company.bankers.map((bank) => (
                <div
                  key={bank.name}
                  className="flex h-20 items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  {bank.logo ? (
                    <SafeImage
                      src={bank.logo}
                      alt={bank.name}
                      fallbackLabel={bank.name}
                      width={110}
                      height={60}
                      className="max-h-10 w-auto object-contain"
                    />
                  ) : (
                    <span className="font-heading text-sm font-bold text-navy-900">
                      {bank.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
