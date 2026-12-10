import { CSSProperties, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { company } from '../data/company';
import { getLenisInstance } from '../lib/gsap';
import { afterTransitionReady } from '../lib/transition';
import { MOTION_MEDIA } from '../lib/motion';
import { Button } from './Button';
import { ErrorBoundary } from './ErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

const HeroIngotCanvas = lazy(() => import('./HeroIngotCanvas'));

function canUseDesktopWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (!window.matchMedia('(min-width: 1024px)').matches) return false;
  if (window.matchMedia(MOTION_MEDIA.reduced).matches) return false;

  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency < 4) {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function HeroSection() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  const [enable3D, setEnable3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  // Load three.js chunk only on desktop + capable WebGL after transition settles & first paint
  useEffect(() => {
    if (!canUseDesktopWebGL()) return;
    let timer = 0;
    const cancelWait = afterTransitionReady(() => {
      timer = window.setTimeout(() => setEnable3D(true), 120);
    });
    return () => {
      cancelWait();
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // Scroll-driven background parallax + hero drift (deferred after transition settles so View Transition stays 60fps)
  useLayoutEffect(() => {
    if (reduceMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let ctx: gsap.Context | null = null;
    const cancelWait = afterTransitionReady(() => {
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_MEDIA.desktop, () => {
          if (bgRef.current) {
            gsap.to(bgRef.current, {
              yPercent: 12,
              force3D: true,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }

          if (innerRef.current) {
            gsap.to(innerRef.current, {
              y: 36,
              opacity: 0.35,
              force3D: true,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }
        });
      }, sectionRef);
    });

    return () => {
      cancelWait();
      ctx?.revert();
    };
  }, [reduceMotion]);

  const handleScrollDown = () => {
    const target = document.getElementById('stats-strip');
    if (!target) return;
    const lenis = getLenisInstance();
    if (lenis) {
      lenis.scrollTo(target, { offset: -68 });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  };

  const words = company.tagline.split(' ');
  const firstLine = words.slice(0, -1).join(' ');
  const highlightWord = words.slice(-1)[0] ?? '';

  return (
    <section
      ref={sectionRef}
      className="relative -mt-18 flex min-h-[calc(100vh)] items-center overflow-hidden bg-metallic-navy pb-20 pt-28 text-white md:pb-24 md:pt-32"
    >
      {/* Parallax industrial backdrop */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-12 inset-x-0"
      >
        <img
          src="/images/hero-nickel.jpg"
          alt=""
          className="h-full w-full object-cover opacity-15 mix-blend-luminosity"
          loading="eager"
          decoding="async"
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-950/45 to-navy-950" />
      </div>

      <div
        ref={innerRef}
        className="relative mx-auto grid w-full max-w-[1280px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8"
      >
        {/* Left copy + CSS masked .rise headline reveal */}
        <div className="lg:col-span-7">
          <div className="rise-wrap">
            <span
              style={{ '--i': 0 } as CSSProperties}
              className="rise inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400"
            >
              Established {company.foundedYear} · Kolkata &amp; Pan-India
            </span>
          </div>

          <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
            <span className="rise-wrap block">
              <span style={{ '--i': 1 } as CSSProperties} className="rise block">
                {firstLine}
              </span>
            </span>
            <span className="rise-wrap block">
              <span style={{ '--i': 2 } as CSSProperties} className="rise block text-amber-400">
                {highlightWord}
              </span>
            </span>
          </h1>

          {/* Amber accent line */}
          <div
            aria-hidden="true"
            className="mt-5 h-0.5 w-32 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-transparent"
          />

          <div className="rise-wrap mt-6">
            <p
              style={{ '--i': 3 } as CSSProperties}
              className="rise max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              {company.heroSubline}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button to="/products" variant="primary" size="lg" magnetic>
              Explore Products
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/enquiry" variant="outline-light" size="lg" magnetic>
              Request a Quote
            </Button>
          </div>
        </div>

        {/* Right visual: preloaded hero-nickel.jpg fallback + lazy WebGL metal ingot on desktop */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-navy-900/85 p-3 shadow-2xl">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-navy-950">
              <img
                src="/images/hero-nickel.jpg"
                alt="Primary Nickel cathodes and industrial metal supply at Kothari Metals Limited"
                width={800}
                height={600}
                loading="eager"
                decoding="async"
                className={`h-full w-full object-cover transition-opacity duration-500 ${
                  canvasReady ? 'opacity-20' : 'opacity-100'
                }`}
              />

              {enable3D && (
                <div
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    canvasReady ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <ErrorBoundary fallback={null}>
                    <Suspense fallback={null}>
                      <HeroIngotCanvas onReady={() => setCanvasReady(true)} />
                    </Suspense>
                  </ErrorBoundary>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <div>
                  <span className="inline-block rounded-full bg-navy-950/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                    Pure Metals &amp; Ferro Alloys
                  </span>
                  <p className="mt-1.5 font-heading text-sm font-semibold text-white">
                    Trusted Metals Supply Since 1977
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={handleScrollDown}
        aria-label="Scroll to company metrics"
        className="group absolute bottom-6 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-slate-300 transition-colors hover:text-amber-400 sm:flex"
      >
        <span>Scroll</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-colors group-hover:border-amber-400/50">
          <ArrowDown className={`h-3.5 w-3.5 text-amber-400 ${reduceMotion ? '' : 'animate-bounce loop-anim'}`} />
        </span>
      </button>
    </section>
  );
}
