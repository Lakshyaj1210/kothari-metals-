import { company } from '../data/company';
import { majorConsumers } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { Button } from '../components/Button';

export default function LeadershipPage() {
  return (
    <>
      <SeoHead
        title="Leadership"
        description="Meet the leadership of Kothari Metals Limited — owned by management and active employees with a focus on stability and risk management."
        path="/leadership"
      />

      <Section variant="dark" className="!py-16 md:!py-24">
        <div className="rise-wrap">
          <span
            style={{ '--i': 0 } as React.CSSProperties}
            className="rise block text-xs font-bold uppercase tracking-widest text-amber-400"
          >
            Governance &amp; Stewardship
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1
            style={{ '--i': 1 } as React.CSSProperties}
            className="rise font-heading text-4xl font-bold text-white sm:text-5xl"
          >
            Leadership
          </h1>
        </div>
        <div className="rise-wrap mt-4">
          <p
            style={{ '--i': 2 } as React.CSSProperties}
            className="rise max-w-3xl text-lg leading-relaxed text-slate-300"
          >
            {company.leadership.ownershipStatement}
          </p>
        </div>
      </Section>

      {/* Directors */}
      <Section variant="light">
        <Reveal>
          <h2 className="font-heading text-3xl font-bold text-navy-900">Board &amp; Management</h2>
        </Reveal>

        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {company.leadership.directors.map((director, idx) => (
            <Reveal key={director.id} delay={idx * 0.1}>
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
                <div className="aspect-[438/360] w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={director.image}
                    alt={`Portrait of ${director.name}`}
                    fallbackLabel={director.name}
                    width={438}
                    height={380}
                    revealClip
                    className="h-full w-full object-cover"
                    style={{ objectPosition: director.imagePosition ?? '50% 20%' }}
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

      {/* Company Profile */}
      <Section variant="white" className="border-y border-slate-200">
        <Reveal className="mx-auto max-w-4xl">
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
                    revealClip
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
