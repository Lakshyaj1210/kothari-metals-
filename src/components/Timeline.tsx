import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TimelineMilestone } from '../data/company';
import { afterTransitionReady } from '../lib/transition';
import { MOTION_MEDIA } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

interface TimelineProps {
  milestones: TimelineMilestone[];
}

function VerticalTimeline({
  milestones,
  reduceMotion,
}: {
  milestones: TimelineMilestone[];
  reduceMotion: boolean;
}) {
  const verticalRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: verticalRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={verticalRef} className="relative pl-8 sm:pl-12">
      <div className="absolute bottom-2 left-3 top-2 w-0.5 bg-slate-200 sm:left-5" />
      <motion.div
        style={{ scaleY: reduceMotion ? 1 : lineScaleY, originY: 0 }}
        className="absolute bottom-2 left-3 top-2 w-0.5 bg-amber-500 sm:left-5"
      />

      <div className="space-y-8">
        {milestones.map((item, idx) => (
          <motion.div
            key={item.year}
            initial={reduceMotion ? false : { opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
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
              <h3 className="mt-3 font-heading text-xl font-bold text-navy-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function Timeline({ milestones }: TimelineProps) {
  const desktopWrapperRef = useRef<HTMLDivElement>(null);
  const desktopSectionRef = useRef<HTMLDivElement>(null);
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const desktopProgressRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [isDesktopInteractive, setIsDesktopInteractive] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(MOTION_MEDIA.desktop).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(MOTION_MEDIA.desktop);
    const update = () => setIsDesktopInteractive(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    if (reduceMotion || !isDesktopInteractive) return;
    const wrapper = desktopWrapperRef.current;
    const section = desktopSectionRef.current;
    const track = desktopTrackRef.current;
    if (!wrapper || !section || !track) return;

    let ctx: gsap.Context | null = null;

    const cancelWait = afterTransitionReady(() => {
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_MEDIA.desktop, () => {
          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - section.clientWidth + 48);

          gsap.to(track, {
            x: () => -getScrollDistance(),
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 16%',
              end: () => `+=${Math.max(getScrollDistance(), 900)}`,
              pin: true,
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onToggle: (self) => {
                track.style.willChange = self.isActive ? 'transform' : 'auto';
              },
            },
          });

          if (desktopProgressRef.current) {
            gsap.fromTo(
              desktopProgressRef.current,
              { scaleX: 0 },
              {
                scaleX: 1,
                force3D: true,
                ease: 'none',
                scrollTrigger: {
                  trigger: section,
                  start: 'top 16%',
                  end: () => `+=${Math.max(getScrollDistance(), 900)}`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        });
      }, desktopWrapperRef);
    });

    return () => {
      cancelWait();
      track.style.willChange = 'auto';
      ctx?.revert();
    };
  }, [reduceMotion, isDesktopInteractive, milestones.length]);

  if (reduceMotion || !isDesktopInteractive) {
    return <VerticalTimeline milestones={milestones} reduceMotion={Boolean(reduceMotion)} />;
  }

  return (
    <div ref={desktopWrapperRef}>
      <div ref={desktopSectionRef} className="overflow-hidden py-4">
        {/* Progress line */}
        <div className="relative mb-8 h-1 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            ref={desktopProgressRef}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-navy-900 via-amber-500 to-amber-400"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Horizontal cards track */}
        <div ref={desktopTrackRef} className="flex w-max items-stretch gap-8 pb-4">
          {milestones.map((item, idx) => (
            <div
              key={item.year}
              className="relative flex w-[380px] shrink-0 flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-[var(--shadow-card)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full bg-navy-900 px-3.5 py-1 font-heading text-xs font-bold tracking-wider text-amber-400">
                    {item.year}
                  </span>
                  <span className="font-heading text-xs font-semibold text-slate-400">
                    0{idx + 1} / 0{milestones.length}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold uppercase tracking-wider text-amber-600">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Milestone
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
