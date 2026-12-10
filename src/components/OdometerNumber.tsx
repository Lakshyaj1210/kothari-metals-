import { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

interface OdometerNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  suffixClassName?: string;
  locale?: string;
  useGrouping?: boolean;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function OdometerNumber({
  value,
  prefix = '',
  suffix = '',
  suffixClassName = '',
  locale = 'en-IN',
  useGrouping = true,
}: OdometerNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduceMotion = useReducedMotion();

  const formatted = value.toLocaleString(locale, { useGrouping });

  if (reduceMotion) {
    return (
      <span ref={ref} className="inline-flex items-baseline tabular-nums">
        {prefix}
        {formatted}
        {suffix && <span className={suffixClassName}>{suffix}</span>}
      </span>
    );
  }

  let digitOrder = 0;

  return (
    <span
      ref={ref}
      aria-label={`${prefix}${formatted}${suffix}`}
      className="inline-flex items-baseline tabular-nums"
    >
      {prefix && <span aria-hidden="true">{prefix}</span>}
      <span aria-hidden="true" className="inline-flex items-baseline">
        {formatted.split('').map((char, idx) => {
          const num = Number(char);
          if (Number.isNaN(num) || char === ' ') {
            return (
              <span key={`sep-${idx}`} className="inline-block">
                {char}
              </span>
            );
          }

          const delayMs = digitOrder * 65;
          digitOrder += 1;

          return (
            <span
              key={`digit-${idx}`}
              className="relative inline-block h-[1.15em] overflow-hidden align-bottom leading-[1.15em]"
            >
              <span
                className="flex flex-col"
                style={{
                  transform: inView ? `translate3d(0, -${num * 10}%, 0)` : 'translate3d(0, 0%, 0)',
                  transition: `transform 900ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
                }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1.15em] leading-[1.15em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      {suffix && (
        <span aria-hidden="true" className={suffixClassName}>
          {suffix}
        </span>
      )}
    </span>
  );
}
