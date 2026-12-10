import { CSSProperties, forwardRef, useState } from 'react';
import { motion, MotionStyle, useReducedMotion } from 'framer-motion';
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from '../lib/motion';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  symbol?: string;
  categoryLabel?: string;
  width?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
  revealClip?: boolean;
}

function getFallbackSymbol(symbol?: string, fallbackLabel?: string, alt?: string): string {
  if (symbol) return symbol;
  const label = (fallbackLabel || alt || '').trim();
  const parenMatch = /\(([A-Za-z]{1,6})\)/.exec(label);
  if (parenMatch?.[1]) return parenMatch[1];
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase() || 'KM';
}

const BRUSHED_METAL_STYLE: CSSProperties = {
  backgroundImage: [
    'repeating-linear-gradient(112deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px)',
    'radial-gradient(circle at 75% 22%, rgba(148,163,184,0.16), transparent 55%)',
    'linear-gradient(135deg, #071124 0%, #0f2342 52%, #1d3557 100%)',
  ].join(', '),
};

export const SafeImage = forwardRef<HTMLImageElement, SafeImageProps>(function SafeImage(
  {
    src,
    alt,
    fallbackLabel,
    symbol,
    categoryLabel,
    width,
    height,
    className = '',
    style,
    priority = false,
    revealClip = false,
  },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  if (failed || !src) {
    const displaySymbol = getFallbackSymbol(symbol, fallbackLabel, alt);
    const displayName = fallbackLabel || alt;

    return (
      <div
        role="img"
        aria-label={alt}
        data-fallback="true"
        style={{ ...BRUSHED_METAL_STYLE, ...style }}
        className={`relative z-10 flex flex-col justify-between overflow-hidden p-4 text-white select-none ${className}`}
      >
        {/* Top-left category chip matching live card layout */}
        <div className="flex items-start justify-between gap-2">
          {categoryLabel ? (
            <span className="rounded-full border border-white/10 bg-navy-950/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-400">
              {categoryLabel}
            </span>
          ) : (
            <span />
          )}
        </div>

        {/* Center large chemical/material symbol in light weight */}
        <div className="my-auto flex items-center justify-center py-2">
          <span className="font-heading text-4xl font-light tracking-tight text-white/85 sm:text-5xl">
            {displaySymbol}
          </span>
        </div>

        {/* Bottom small product name */}
        <div className="truncate text-left text-xs font-medium tracking-wide text-slate-300">
          {displayName}
        </div>
      </div>
    );
  }

  if (revealClip && !reduceMotion) {
    if (priority) {
      return (
        <motion.img
          ref={ref}
          src={src}
          alt={alt}
          width={width}
          height={height}
          style={style as MotionStyle | undefined}
          loading="eager"
          decoding="async"
          onError={() => setFailed(true)}
          initial={{ clipPath: 'inset(14% 0% 0% 0%)', scale: 1.05 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
          transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE.outExpo }}
          className={className}
        />
      );
    }

    return (
      <motion.img
        ref={ref}
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={style as MotionStyle | undefined}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        initial={{ clipPath: 'inset(14% 0% 0% 0%)', scale: 1.05 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
        viewport={MOTION_VIEWPORT}
        transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE.outExpo }}
        className={className}
      />
    );
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={width}
      height={height}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
});
