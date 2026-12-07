import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Car,
  Cog,
  Download,
  Factory,
  Flame,
  Layers,
  Shield,
  Ship,
  Warehouse,
} from 'lucide-react';
import { company } from '../data/company';
import { featuredProducts } from '../data/products';
import { industries } from '../data/industries';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { HeroCarousel } from '../components/HeroCarousel';
import { StatCounter } from '../components/StatCounter';
import { ProductCard } from '../components/ProductCard';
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
  const reduceMotion = useReducedMotion();

  return (
    <>
      <SeoHead
        title={`${company.name} — ${company.tagline}`}
        description={company.heroSubline}
        path="/"
        includeOrgSchema
      />

      {/* 1. Hero Section */}
      <section className="relative -mt-18 overflow-hidden bg-metallic-navy pb-20 pt-28 text-white md:pb-28 md:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
                Established {company.foundedYear} · Kolkata &amp; Pan-India
              </span>
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-6 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              {company.tagline.split(' ').slice(0, -1).join(' ')}{' '}
              <span className="text-amber-400">
                {company.tagline.split(' ').slice(-1)[0]}
              </span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              {company.heroSubline}
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Button to="/products" variant="primary" size="lg" magnetic>
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/enquiry" variant="outline-light" size="lg" magnetic>
                Request a Quote
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <HeroCarousel />
          </motion.div>
        </div>
      </section>

      {/* 2. Stats Strip */}
      <Section variant="dark" className="border-t border-white/10 !py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {company.stats.map((stat) => (
            <StatCounter
              key={stat.id}
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              label={stat.label}
              detail={stat.detail}
            />
          ))}
        </div>
      </Section>

      {/* 3. Featured Products Grid */}
      <Section variant="light">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Core Portfolio
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
                Featured Metals &amp; Alloys
              </h2>
            </div>
            <Button to="/products" variant="outline" size="md">
              View All 19+ Products
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product, idx) => (
            <Reveal key={product.slug} delay={idx * 0.05}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 4. Creating Value for Our Customer */}
      <Section variant="dark">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Our Economic Role
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
              {company.valuePropositionTitle}
            </h2>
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
            <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
              Industries Served
            </h2>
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

      {/* 6. Infrastructure & Logistics Highlight */}
      <Section variant="white" className="border-y border-slate-200">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Infrastructure &amp; Logistics
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
              Port-Proximate Warehousing Across India
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Strategic warehousing near eastern and western maritime gateways enables faster
              customs clearance, buffer stock reliability, and responsive pan-India dispatch.
            </p>
            <div className="mt-6">
              <Button to="/presence" variant="secondary" size="md">
                Explore All 7 Locations
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            <Reveal delay={0.08}>
              <div className="h-full rounded-2xl border border-slate-200 bg-surface-light p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                  <Ship className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
                  Kolkata — Calcutta Port Hub
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  ~35,000 sq ft warehouse with 1,200–1,500 MT capacity at 9 Transport Road, Kolkata
                  700088, close to Calcutta Port.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="h-full rounded-2xl border border-slate-200 bg-surface-light p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-amber-400">
                  <Warehouse className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
                  Mumbai — Nhava Sheva Belt
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  ~25,000 sq ft facility in Taloja MIDC (est. 12 Nov 2011) with office and twin
                  warehouses near Nhava Sheva Port.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* 7. Trusted by Banking Partners Marquee */}
      <Section variant="white" className="!py-14">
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
            <Button href={company.csrPolicyUrl} download variant="secondary" size="md">
              <Download className="h-4 w-4" />
              Download CSR Policy
            </Button>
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
