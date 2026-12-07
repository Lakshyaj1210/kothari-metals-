import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

interface StatCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail?: string;
  durationMs?: number;
}

export function StatCounter({
  value,
  prefix = '',
  suffix = '',
  label,
  detail,
  durationMs = 1200,
}: StatCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setDisplayValue(value);
      return;
    }

    let start: number | null = null;
    let rafId = 0;

    const step = (timestamp: number) => {
      if (start === null) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, durationMs, reduceMotion]);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:border-amber-500/40"
    >
      <div className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {prefix}
        {displayValue.toLocaleString('en-IN')}
        {suffix && <span className="text-amber-500">{suffix}</span>}
      </div>
      <div className="mt-2 text-sm font-semibold uppercase tracking-wider text-amber-400">
        {label}
      </div>
      {detail && <p className="mt-1 text-xs text-slate-300">{detail}</p>}
    </div>
  );
}
