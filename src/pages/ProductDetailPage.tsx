import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { products } from '../data/products';
import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { SafeImage } from '../components/SafeImage';
import { Button } from '../components/Button';
import { TransitionLink } from '../components/TransitionLink';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <Section variant="light" className="min-h-[60vh] flex items-center">
        <div className="mx-auto max-w-lg text-center">
          <h1 className="font-heading text-3xl font-bold text-navy-900">Product Not Found</h1>
          <p className="mt-3 text-slate-600">
            The requested product could not be found in our catalogue.
          </p>
          <div className="mt-6">
            <Button to="/products" variant="primary">
              Back to Products
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <>
      <SeoHead
        title={`${product.name} — ${product.category}`}
        description={product.shortDescription}
        path={`/products/${product.slug}`}
      />

      <Section variant="light" className="!py-12 md:!py-16">
        <TransitionLink
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-amber-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Products
        </TransitionLink>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Image (shared-element morph target: product-hero) */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
              <SafeImage
                src={product.image}
                alt={product.name}
                fallbackLabel={product.name}
                symbol={product.symbol}
                categoryLabel={product.category}
                width={1600}
                height={1000}
                priority
                style={{ viewTransitionName: 'product-hero' }}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            {(product.imageIsIllustrative || product.imageCredit) && (
              <div className="mt-2.5 space-y-1 text-center text-xs text-slate-500">
                {product.imageIsIllustrative && <p>Representative image</p>}
                {product.imageCredit && (
                  <p>
                    Photo: {product.imageCredit.author} /{' '}
                    <a
                      href={product.imageCredit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-navy-900"
                    >
                      {product.imageCredit.source}
                    </a>
                    ,{' '}
                    <a
                      href={product.imageCredit.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-navy-900"
                    >
                      {product.imageCredit.license}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Info & Specs */}
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-navy-900 px-3.5 py-1 text-xs font-semibold text-amber-400">
              {product.category}
            </span>
            <div className="rise-wrap mt-3">
              <h1
                style={{ '--i': 0 } as React.CSSProperties}
                className="rise font-heading text-3xl font-bold text-navy-900 sm:text-4xl"
              >
                {product.name}
              </h1>
            </div>
            <div className="rise-wrap mt-4">
              <p
                style={{ '--i': 1 } as React.CSSProperties}
                className="rise text-base leading-relaxed text-slate-700"
              >
                {product.shortDescription}
              </p>
            </div>

            {/* Variants / Grades */}
            {product.variants && product.variants.length > 0 && (
              <div className="mt-6">
                <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500">
                  Available Grades &amp; Forms
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <span
                      key={variant}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 shadow-xs"
                    >
                      {variant}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Chemical Specification Table */}
            <div className="mt-8">
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500">
                Typical Specification
              </h2>

              {product.specs && product.specs.length > 0 ? (
                <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-navy-900 text-xs uppercase tracking-wider text-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Element / Parameter</th>
                        <th className="px-5 py-3 font-semibold">Specification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {product.specs.map((row) => (
                        <tr key={row.element} className="hover:bg-surface-light">
                          <td className="px-5 py-3 font-medium text-navy-900">{row.element}</td>
                          <td className="px-5 py-3 font-mono text-slate-700">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {product.specsNote && (
                    <div className="flex items-start gap-2 border-t border-slate-200 bg-surface-light px-5 py-3 text-xs text-slate-600">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{product.specsNote}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
                  <Info className="h-5 w-5 shrink-0 text-amber-500" />
                  <span>
                    <strong>Specifications on request</strong> — detailed Certificate of Analysis
                    (CoA) and grade tolerances are shared upon enquiry.
                  </span>
                </div>
              )}
            </div>

            {/* Applications */}
            <div className="mt-8">
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500">
                Typical Industrial Applications
              </h2>
              <ul className="mt-3 space-y-2">
                {product.applications.map((app) => (
                  <li key={app} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <div className="mt-8 flex flex-wrap gap-4">
              <Button to={`/enquiry?product=${product.slug}`} variant="primary" size="lg" magnetic>
                Enquire Now
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/contact" variant="outline" size="lg">
                Contact Regional Branch
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
