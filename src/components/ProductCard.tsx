import { memo, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Product } from '../data/products';
import { isFinePointer } from '../lib/motion';
import { SafeImage } from './SafeImage';
import { TransitionLink } from './TransitionLink';

interface ProductCardProps {
  product: Product;
  enableMorph?: boolean;
}

export const ProductCard = memo(function ProductCard({
  product,
  enableMorph = false,
}: ProductCardProps) {
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const previewChips = product.specs
    ? product.specs.slice(0, 3).map((s) => `${s.element.split(' ')[0]}: ${s.value}`)
    : product.variants
      ? product.variants.slice(0, 3)
      : ['Specs on request'];

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduceMotion || !isFinePointer() || !cardRef.current) return;
    const card = cardRef.current;
    const glare = glareRef.current;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = ((px - 0.5) * 6).toFixed(2);
    const rotateX = ((0.5 - py) * 6).toFixed(2);
    const glareX = Math.round(e.clientX - rect.left - 140);
    const glareY = Math.round(e.clientY - rect.top - 140);

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -3px, 0)`;
      if (glare) {
        glare.style.opacity = '1';
        glare.style.transform = `translate3d(${glareX}px, ${glareY}px, 0)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  const handleBeforeNavigate = () => {
    if (enableMorph && imgRef.current) {
      imgRef.current.style.viewTransitionName = 'product-hero';
    }
  };

  const handleTransitionFinished = () => {
    if (imgRef.current) {
      imgRef.current.style.viewTransitionName = '';
    }
  };

  return (
    <TransitionLink
      ref={cardRef}
      to={`/products/${product.slug}`}
      onBeforeNavigate={handleBeforeNavigate}
      onTransitionFinished={handleTransitionFinished}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="product-card-item group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-200 hover:border-navy-900/30 hover:shadow-[var(--shadow-card-hover)]"
    >
      {/* Pre-rendered glare circle moved exclusively via transform + opacity */}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 h-[280px] w-[280px] rounded-full opacity-0 transition-opacity duration-200"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 65%)',
        }}
      />

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <SafeImage
          ref={imgRef}
          src={product.image}
          alt={product.name}
          fallbackLabel={product.name}
          symbol={product.symbol}
          categoryLabel={product.category}
          width={800}
          height={500}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-navy-900/90 px-3 py-1 text-xs font-medium text-amber-400">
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
    </TransitionLink>
  );
});
