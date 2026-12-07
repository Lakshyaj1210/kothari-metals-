import { company } from '../data/company';
import { industries } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Timeline } from '../components/Timeline';
import { Button } from '../components/Button';
import { SafeImage } from '../components/SafeImage';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="Founded in 1977, Kothari Metals Limited imports and supplies non-ferrous metals and ferro alloys across India with a ₹2,200 Cr turnover."
        path="/about"
      />

      {/* Page Hero */}
      <Section variant="dark" className="!py-16 md:!py-24">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Since {company.foundedYear}
          </span>
          <h1 className="mt-3 font-heading text-4xl font-bold text-white sm:text-5xl">
            About Kothari Metals Limited
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">
            {company.aboutCopy.intro}
          </p>
        </Reveal>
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

              <div className="mt-6 space-y-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-wider text-slate-300">
                    {company.financials.capitalLabel} (as on {company.financials.capitalAsOn})
                  </div>
                  <div className="mt-1 font-heading text-3xl font-bold text-amber-400">
                    {company.financials.capitalValue}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-wider text-slate-300">
                    {company.financials.turnoverLabel} (as on {company.financials.turnoverAsOn})
                  </div>
                  <div className="mt-1 font-heading text-3xl font-bold text-white">
                    {company.financials.turnoverValue}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-wider text-slate-300">
                    {company.financials.estimatedTurnoverLabel}
                  </div>
                  <div className="mt-1 font-heading text-3xl font-bold text-amber-400">
                    {company.financials.estimatedTurnoverValue}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 1977-2026 Timeline */}
      <Section variant="white" className="border-y border-slate-200">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Milestones
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900">
              1977 to Today
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Steady expansion from our Kolkata foundation into a pan-India metals and ferro alloys
              distribution network.
            </p>
            <div className="mt-6">
              <Button to="/presence" variant="secondary" size="md">
                View Branch Network
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            <Timeline milestones={company.timeline} />
          </div>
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
