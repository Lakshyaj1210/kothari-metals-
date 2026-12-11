import { useMemo, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import {
  products,
  onRequestProducts,
  ProductCategory,
} from '../data/products';
import { MOTION_EASE } from '../lib/motion';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/Button';

const categories: Array<'All' | ProductCategory> = [
  'All',
  'Pure Metals',
  'Ferro Alloys',
];

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [query, setQuery] = useState('');
  const reduceMotion = useReducedMotion();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.variants?.some((v) => v.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <>
      <SeoHead
        title="Products"
        description="Explore Kothari Metals Limited's portfolio of Pure Metals and Ferro Alloys including Primary Nickel, Silicon Metal, Tin, Magnesium, Ferro Vanadium, and more."
        path="/products"
      />

      <Section variant="dark" className="!py-16 md:!py-20">
        <div className="rise-wrap">
          <span style={{ '--i': 0 } as React.CSSProperties} className="rise block text-xs font-bold uppercase tracking-widest text-amber-400">
            Product Catalogue
          </span>
        </div>
        <div className="rise-wrap mt-3">
          <h1 style={{ '--i': 1 } as React.CSSProperties} className="rise font-heading text-4xl font-bold text-white sm:text-5xl">
            Non-Ferrous Metals &amp; Ferro Alloys
          </h1>
        </div>
        <div className="rise-wrap mt-3">
          <p style={{ '--i': 2 } as React.CSSProperties} className="rise max-w-2xl text-base text-slate-300">
            Select a product to inspect available grades, chemical specifications, and submit a
            commercial enquiry.
          </p>
        </div>
      </Section>

      <Section variant="light">
        {/* Filters & Search */}
        <LayoutGroup>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div role="tablist" aria-label="Product categories" className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={selected}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'text-amber-400'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId={reduceMotion ? undefined : 'products-cat-pill'}
                        transition={{ duration: 0.3, ease: MOTION_EASE.outExpo }}
                        className="absolute inset-0 rounded-xl bg-navy-900"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search metals or grades..."
                aria-label="Search products"
                className="w-full rounded-xl border border-slate-200 bg-surface-light py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="font-heading text-lg font-semibold text-navy-900">
                No matching products found
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your search or contact our sales team for custom grades.
              </p>
              <div className="mt-5">
                <Button
                  variant="outline"
                  onClick={() => {
                    setActiveCategory('All');
                    setQuery('');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.slug} product={product} enableMorph />
              ))}
            </div>
          )}
        </LayoutGroup>

        {/* Available on request */}
        <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 shadow-[var(--shadow-card)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Additional Supply
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-navy-900">
                Also Available on Request
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                We also source and supply the following materials against specific customer
                requirements:
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {onRequestProducts.map((item) => (
                  <span
                    key={item.name}
                    className="rounded-xl border border-slate-200 bg-surface-light px-4 py-2 font-heading text-sm font-semibold text-navy-900"
                  >
                    {item.name} ·{' '}
                    <span className="font-normal text-slate-500">{item.category}</span>
                  </span>
                ))}
              </div>
            </div>
            <Button to="/enquiry" variant="primary" size="md">
              Enquire for Custom Grades
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
