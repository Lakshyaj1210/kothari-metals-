import { ReactNode } from 'react';

interface MarqueeProps {
  items: ReactNode[];
  className?: string;
}

export function Marquee({ items, className = '' }: MarqueeProps) {
  return (
    <div className={`marquee-wrapper relative overflow-hidden py-3 ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface-card to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface-card to-transparent sm:w-24" />
      <div className="animate-marquee gap-6">
        {items.map((item, idx) => (
          <div key={`a-${idx}`} className="shrink-0">
            {item}
          </div>
        ))}
        {items.map((item, idx) => (
          <div
            key={`b-${idx}`}
            aria-hidden="true"
            className="hidden shrink-0 [@media(prefers-reduced-motion:no-preference)]:block"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
