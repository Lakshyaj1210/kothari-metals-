import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Product } from '../data/products';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const previewChips = product.specs
    ? product.specs.slice(0, 3).map((s) => `${s.element.split(' ')[0]}: ${s.value}`)
    : product.variants
      ? product.variants.slice(0, 3)
      : ['Specs on request'];

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:border-navy-900/30 hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <SafeImage
          src={product.image}
          alt={product.name}
          fallbackLabel={product.name}
          width={800}
          height={530}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-navy-900/85 px-3 py-1 text-xs font-medium text-amber-400 backdrop-blur-sm">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-lg font-bold text-navy-900 transition-colors group-hover:text-amber-600">
            {product.name}
          </h3>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy-900 transition-colors group-hover:bg-amber-500 group-hover:text-navy-950">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
          {previewChips.map((chip) => (
            <span
              key={chip}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors group-hover:bg-navy-900/5 group-hover:text-navy-900"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
