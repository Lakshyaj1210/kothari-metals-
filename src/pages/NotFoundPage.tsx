import { SeoHead } from '../components/SeoHead';
import { Section } from '../components/Section';
import { Button } from '../components/Button';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found"
        description="The requested page could not be found."
        path="/404"
        noindex
      />
      <Section variant="light" className="flex min-h-[65vh] items-center">
        <div className="mx-auto max-w-lg text-center">
          <span className="font-heading text-6xl font-bold text-amber-500">404</span>
          <div className="rise-wrap mt-4">
            <h1
              style={{ '--i': 0 } as React.CSSProperties}
              className="rise font-heading text-3xl font-bold text-navy-900"
            >
              Page Not Found
            </h1>
          </div>
          <div className="rise-wrap mt-3">
            <p
              style={{ '--i': 1 } as React.CSSProperties}
              className="rise text-base text-slate-600"
            >
              The page you are looking for may have been moved or does not exist.
            </p>
          </div>
          <div className="mt-8 flex justify-center gap-4">
            <Button to="/" variant="primary">
              Back to Home
            </Button>
            <Button to="/products" variant="outline">
              Browse Products
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
