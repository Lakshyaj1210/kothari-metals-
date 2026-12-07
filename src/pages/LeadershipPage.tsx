import { company } from '../data/company';
import { majorConsumers } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { Button } from '../components/Button';
import { ShieldCheck, Warehouse } from 'lucide-react';

export default function LeadershipPage() {
  return (
    <>
      <SeoHead
        title="Leadership"
        description="Meet the leadership of Kothari Metals Limited — owned by management and active employees with a focus on stability and risk management."
        path="/leadership"
      />

      <Section variant="dark" className="!py-16 md:!py-24">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Governance &amp; Stewardship
          </span>
          <h1 className="mt-3 font-heading text-4xl font-bold text-white sm:text-5xl">
            Leadership
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">
            {company.leadership.ownershipStatement}
          </p>
        </Reveal>
      </Section>

      {/* Directors */}
      <Section variant="light">
        <Reveal>
          <h2 className="font-heading text-3xl font-bold text-navy-900">Board &amp; Management</h2>
        </Reveal>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {company.leadership.directors.map((director, idx) => (
            <Reveal key={director.id} delay={idx * 0.1}>
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
                <div className="aspect-[438/360] w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={director.image}
                    alt={`${director.name}, ${director.title}`}
                    fallbackLabel={director.name}
                    width={438}
                    height={380}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-6">
                  <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-600">
                    {director.title}
                  </span>
                  <h3 className="mt-3 font-heading text-2xl font-bold text-navy-900">
                    {director.name}
                  </h3>
                  {director.bio.trim().length > 0 && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{director.bio}</p>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Invest in Infrastructure & Company Profile */}
      <Section variant="white" className="border-y border-slate-200">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="h-full rounded-3xl bg-metallic-navy p-8 text-white">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-navy-950">
                <Warehouse className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-heading text-2xl font-bold">Invest in Infrastructure</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                {company.leadership.infrastructureStatement}
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-medium text-amber-400">
                <ShieldCheck className="h-4 w-4" />
                Strategic warehousing near Calcutta &amp; Nhava Sheva Ports
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Company Profile
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900">
              Supplying Quality Raw Materials Since 1977
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
              {company.leadership.companyProfile.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="mt-7">
              <Button to="/products" variant="primary" size="md">
                Explore Product Portfolio
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Major Consumers */}
      <Section variant="light">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
            End-Use Sectors
          </span>
          <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900">Major Consumers</h2>
        </Reveal>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {majorConsumers.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    width={800}
                    height={445}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />
                  <h3 className="absolute bottom-4 left-5 font-heading text-xl font-bold text-white">
                    {item.name}
                  </h3>
                </div>
                <p className="p-5 text-sm leading-relaxed text-slate-600">{item.caption}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
