import { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { MOTION_DURATION, MOTION_EASE } from '../lib/motion';

interface AnimatedHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  mode?: 'split' | 'scramble';
  className?: string;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function AnimatedHeading({
  text,
  as = 'h2',
  mode = 'split',
  className = '',
}: AnimatedHeadingProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  const scrambleSpanRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  // Direct DOM textContent update in scramble mode (zero React re-renders)
  useEffect(() => {
    if (mode !== 'scramble' || reduceMotion || !inView) return;
    const span = scrambleSpanRef.current;
    if (!span) return;

    // Only scramble short headings (<40 chars)
    if (text.length >= 40) {
      span.textContent = text;
      return;
    }

    let frame = 0;
    const totalFrames = 14;
    let rafId = 0;
    let lastTime = 0;

    const step = (time: number) => {
      if (time - lastTime >= 32) {
        lastTime = time;
        frame += 1;
        const progress = frame / totalFrames;
        const revealCount = Math.floor(progress * text.length);

        span.textContent = text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '&' || ch === '·' || ch === '—') return ch;
            if (idx < revealCount) return ch;
            return SCRAMBLE_CHARS[(idx * 7 + frame * 3) % SCRAMBLE_CHARS.length] ?? ch;
          })
          .join('');
      }

      if (frame < totalFrames) {
        rafId = requestAnimationFrame(step);
      } else {
        span.textContent = text;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      span.textContent = text;
    };
  }, [inView, mode, reduceMotion, text]);

  const Tag = as;

  if (reduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  if (mode === 'scramble') {
    return (
      <Tag ref={ref} aria-label={text} className={className}>
        <span ref={scrambleSpanRef} aria-hidden="true">
          {text}
        </span>
      </Tag>
    );
  }

  const words = text.split(' ');

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ y: '100%', opacity: 0.2 }}
            animate={inView ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.2 }}
            transition={{
              duration: MOTION_DURATION.normal,
              delay: Math.min(idx * 0.035, 0.25),
              ease: MOTION_EASE.outExpo,
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
