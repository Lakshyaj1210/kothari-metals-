import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { products } from '../data/products';
import { getLenisInstance } from '../lib/gsap';
import { afterTransitionReady } from '../lib/transition';
import { Button } from './Button';
import { SafeImage } from './SafeImage';
import { TransitionLink } from './TransitionLink';

gsap.registerPlugin(ScrollTrigger);

// Tuned cylindrical-helix constants verified across 1920..768px viewports
const SPIRAL_CONFIG = {
  thetaDeg: 12,
  gapPx: 120,
  perspectivePx: 2400,
  zActiveBoostPx: 40,
  maxRotateDeg: 38,
  stepYPx: 14,
  maxYPx: 28,
} as const;

const HELIX_MEDIA_QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getResponsiveCardWidth(): number {
  if (typeof window === 'undefined') return 280;
  return clamp(window.innerWidth * 0.22, 240, 320);
}

function getMaxSideNeighbors(): number {
  if (typeof window === 'undefined') return 2;
  return window.innerWidth >= 1280 ? 2 : 1;
}

function getSpiralRadius(cardW: number): number {
  const thetaRad = (SPIRAL_CONFIG.thetaDeg * Math.PI) / 180;
  return (cardW + SPIRAL_CONFIG.gapPx) / (2 * Math.sin(thetaRad / 2));
}

const HelixReadout = memo(function HelixReadout({
  index,
  total,
}: {
  index: number;
  total: number;
}) {
  const activeProduct = products[index] ?? products[0];
  if (!activeProduct) return null;

  return (
    <div
      data-helix-readout="true"
      className="relative z-[5] mx-auto mt-5 flex w-full max-w-2xl items-center justify-between gap-4 rounded-2xl border border-white/15 bg-navy-900 px-5 py-3 shadow-xl"
    >
      <div className="min-w-0">
        <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} ·{' '}
          {activeProduct.category}
        </span>
        <p className="truncate font-heading text-base font-bold text-white">
          {activeProduct.name}
        </p>
      </div>
      <TransitionLink
        to={`/products/${activeProduct.slug}`}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-navy-950 transition-colors hover:bg-amber-400"
      >
        View product
        <ArrowUpRight className="h-3.5 w-3.5" />
      </TransitionLink>
    </div>
  );
});

export function HelixShowcase() {
  const reduceMotion = useReducedMotion();
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeFloatRef = useRef(0);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHelixViewport, setIsHelixViewport] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(HELIX_MEDIA_QUERY).matches;
  });

  const items = products;
  const maxIndex = Math.max(items.length - 1, 1);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(HELIX_MEDIA_QUERY);
    const update = () => setIsHelixViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  /**
   * Applies exact parametric 3D helix placement directly to card DOM nodes
   * (zero React re-renders per scroll frame, zero CSS scale).
   */
  const applyHelixState = useCallback(
    (activeFloat: number, isMoving = false) => {
      activeFloatRef.current = activeFloat;
      const cardW = getResponsiveCardWidth();
      const maxSide = getMaxSideNeighbors();
      const R = getSpiralRadius(cardW);
      const thetaRad = (SPIRAL_CONFIG.thetaDeg * Math.PI) / 180;
      const nearest = clamp(Math.round(activeFloat), 0, items.length - 1);

      for (let i = 0; i < items.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const distInt = Math.abs(i - nearest);
        const k = i - activeFloat;
        const absK = Math.abs(k);

        if (distInt > maxSide) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          el.style.willChange = 'auto';
          el.style.zIndex = '1';
          continue;
        }

        const angle = k * thetaRad;
        const x = R * Math.sin(angle);
        const z =
          R * (Math.cos(angle) - 1) +
          SPIRAL_CONFIG.zActiveBoostPx * Math.max(0, 1 - absK);
        const rotDeg = clamp(
          k * SPIRAL_CONFIG.thetaDeg,
          -SPIRAL_CONFIG.maxRotateDeg,
          SPIRAL_CONFIG.maxRotateDeg,
        );
        const y = clamp(
          k * SPIRAL_CONFIG.stepYPx,
          -SPIRAL_CONFIG.maxYPx,
          SPIRAL_CONFIG.maxYPx,
        );
        const opacity = absK < 0.01 ? 1 : Math.max(0.35, 1 - 0.28 * absK);

        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        el.style.willChange = isMoving ? 'transform' : 'auto';
        el.style.zIndex = String(20 - Math.round(absK * 4));
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotDeg.toFixed(2)}deg)`;
        el.style.borderColor =
          distInt === 0 ? '#FFB946' : 'rgba(255, 255, 255, 0.14)';
      }

      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }
    },
    [items.length],
  );

  useLayoutEffect(() => {
    if (reduceMotion || !isHelixViewport) return;
    const section = pinSectionRef.current;
    if (!section) return;

    applyHelixState(0, false);

    let ctx: gsap.Context | null = null;
    const proxy = { progress: 0 };

    const handleResize = () => applyHelixState(activeFloatRef.current, false);
    window.addEventListener('resize', handleResize);

    const cancelWait = afterTransitionReady(() => {
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(HELIX_MEDIA_QUERY, () => {
          const st = ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(items.length * 145, 2200)}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            animation: gsap.to(proxy, {
              progress: 1,
              ease: 'none',
            }),
            onToggle: (self) => {
              applyHelixState(self.progress * maxIndex, self.isActive);
            },
            onUpdate: (self) => {
              applyHelixState(self.progress * maxIndex, self.isActive);
            },
            onRefresh: (self) => {
              applyHelixState(self.progress * maxIndex, false);
            },
          });
          scrollTriggerRef.current = st;
        });
      }, pinWrapperRef);
    });

    return () => {
      cancelWait();
      window.removeEventListener('resize', handleResize);
      scrollTriggerRef.current = null;
      ctx?.revert();
    };
  }, [reduceMotion, isHelixViewport, items.length, maxIndex, applyHelixState]);

  const scrollToCard = (targetIdx: number) => {
    const st = scrollTriggerRef.current;
    if (!st) {
      applyHelixState(targetIdx, false);
      return;
    }
    const targetScroll = st.start + (targetIdx / maxIndex) * (st.end - st.start);
    const lenis = getLenisInstance();
    if (lenis) {
      lenis.scrollTo(targetScroll, { duration: 0.65 });
    } else {
      window.scrollTo({ top: targetScroll, behavior: 'auto' });
    }
  };

  const scrollSnapBy = (dir: -1 | 1) => {
    const el = scrollTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 300, behavior: 'auto' });
  };

  return (
    <div ref={pinWrapperRef}>
      <section
        ref={pinSectionRef}
        aria-label="Interactive product portfolio showcase"
        className="relative overflow-x-clip bg-metallic-navy pb-6 pt-16 text-white md:pb-8 md:pt-20"
      >
        <div className="relative flex w-full flex-col">
          {/* Row 1: Header (relative z-10, owns its own row) */}
          <div
            data-helix-header="true"
            className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-start justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-end lg:px-8"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Core Portfolio · {items.length} Materials
              </span>
              <h2 className="mt-1.5 font-heading text-3xl font-bold text-white sm:text-4xl">
                Pure Metals &amp; Ferro Alloys
              </h2>
              {isHelixViewport && !reduceMotion && (
                <p className="mt-1.5 text-sm text-slate-300">
                  Scroll to spiral through our supply catalogue, or select any material below.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(!isHelixViewport || reduceMotion) && (
                <div className="flex items-center gap-2 md:hidden">
                  <button
                    type="button"
                    onClick={() => scrollSnapBy(-1)}
                    aria-label="Scroll products left"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:border-amber-400/50 hover:text-amber-400"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSnapBy(1)}
                    aria-label="Scroll products right"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:border-amber-400/50 hover:text-amber-400"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <Button to="/products" variant="primary" size="md" magnetic>
                View All {items.length}+ Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Row 2 & 3: Interactive 3D Helix Stage + Bottom Readout Bar */}
          {isHelixViewport && !reduceMotion ? (
            <div className="mt-4 flex flex-col">
              {/* Row 2: Masked 3D Stage */}
              <div
                data-helix-stage="true"
                className="relative z-[1] mx-auto w-full max-w-[1720px]"
                style={{
                  isolation: 'isolate',
                  overflow: 'clip',
                  height: 'clamp(420px, 56vh, 560px)',
                  maskImage:
                    'linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%)',
                }}
              >
                {/* Perspective context inside stage (keeps mask-image from flattening 3D children) */}
                <div
                  className="relative flex h-full w-full items-center justify-center"
                  style={{
                    perspective: `${SPIRAL_CONFIG.perspectivePx}px`,
                    perspectiveOrigin: '50% 45%',
                  }}
                >
                  {items.map((product, i) => (
                    <TransitionLink
                      key={product.slug}
                      ref={(el) => {
                        cardRefs.current[i] = el;
                      }}
                      to={`/products/${product.slug}`}
                      data-helix-card={product.slug}
                      aria-label={`View ${product.name} — ${product.category}`}
                      onClick={(e) => {
                        if (i !== activeIndexRef.current) {
                          e.preventDefault();
                          scrollToCard(i);
                        }
                      }}
                      onFocus={() => {
                        if (i !== activeIndexRef.current) {
                          scrollToCard(i);
                        }
                      }}
                      style={{
                        width: 'clamp(240px, 22vw, 320px)',
                        height: '330px',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="group absolute flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-navy-900 focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-navy-950">
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          fallbackLabel={product.name}
                          symbol={product.symbol}
                          categoryLabel={product.category}
                          priority={i < 5}
                          width={540}
                          height={340}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-navy-950/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                          {product.category}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <h3 className="font-heading text-base font-bold leading-snug text-white group-hover:text-amber-400">
                            {product.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                            {product.shortDescription}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs font-semibold text-amber-400">
                          <span>View product</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </div>
                      </div>
                    </TransitionLink>
                  ))}
                </div>
              </div>

              {/* Row 3: Bottom Readout Bar */}
              <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
                <HelixReadout index={activeIndex} total={items.length} />
              </div>
            </div>
          ) : (
            /* Mobile (< 768px) & reduced-motion fallback */
            <div
              ref={scrollTrackRef}
              className={`mx-auto mt-8 w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 ${reduceMotion
                ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4'
                : 'flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4'
                }`}
            >
              {items.map((product) => (
                <TransitionLink
                  key={product.slug}
                  to={`/products/${product.slug}`}
                  aria-label={`View ${product.name} — ${product.category}`}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-navy-900 transition-colors hover:border-amber-400/60 focus-visible:outline-2 focus-visible:outline-amber-400 ${reduceMotion ? '' : 'w-[280px] shrink-0 snap-start sm:w-[300px]'
                    }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-950">
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      fallbackLabel={product.name}
                      symbol={product.symbol}
                      categoryLabel={product.category}
                      width={540}
                      height={340}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-navy-950/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-heading text-base font-bold text-white group-hover:text-amber-400">
                        {product.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                        {product.shortDescription}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                      View product
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </TransitionLink>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
