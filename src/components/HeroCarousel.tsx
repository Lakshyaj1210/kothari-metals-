import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { heroCarouselProducts } from '../data/products';
import { SafeImage } from './SafeImage';

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const items = heroCarouselProducts;

  useEffect(() => {
    if (reduceMotion || items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [items.length, reduceMotion]);

  const current = items[index] ?? items[0];
  if (!current) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-navy-900/70 p-3 shadow-2xl backdrop-blur-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-navy-950">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.slug}
            initial={reduceMotion ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full w-full"
          >
            <SafeImage
              src={current.image}
              alt={current.name}
              fallbackLabel={current.name}
              width={800}
              height={530}
              priority
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/25 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400 backdrop-blur-sm">
            {current.category}
          </span>
          <div className="mt-2 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-white sm:text-2xl">
                {current.name}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs text-slate-300 sm:text-sm">
                {current.shortDescription}
              </p>
            </div>
            <Link
              to={`/products/${current.slug}`}
              aria-label={`View ${current.name} specifications`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-navy-950 transition-transform hover:scale-105"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Progress / selector dots */}
      <div className="mt-3 flex items-center justify-between gap-2 px-2 pb-1">
        <div className="flex flex-1 gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${item.name}`}
              className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
            >
              <span
                className={`block h-full rounded-full transition-all duration-300 ${
                  i === index ? 'w-full bg-amber-500' : 'w-0 bg-white/40 group-hover:w-full'
                }`}
              />
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-slate-300">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
