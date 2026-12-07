import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { TimelineMilestone } from '../data/company';

interface TimelineProps {
  milestones: TimelineMilestone[];
}

export function Timeline({ milestones }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={containerRef} className="relative pl-8 sm:pl-12">
      {/* Background track */}
      <div className="absolute bottom-2 left-3 top-2 w-0.5 bg-slate-200 sm:left-5" />
      {/* Animated draw line */}
      <motion.div
        style={{ scaleY: reduceMotion ? 1 : lineScaleY, originY: 0 }}
        className="absolute bottom-2 left-3 top-2 w-0.5 bg-amber-500 sm:left-5"
      />

      <div className="space-y-10">
        {milestones.map((item, idx) => (
          <motion.div
            key={item.year}
            initial={reduceMotion ? false : { opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
            className="relative"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[25px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-amber-500 bg-white sm:-left-[33px]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-navy-900" />
            </span>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
              <span className="inline-block rounded-full bg-navy-900 px-3 py-1 font-heading text-xs font-bold tracking-wider text-amber-400">
                {item.year}
              </span>
              <h3 className="mt-3 font-heading text-xl font-bold text-navy-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
