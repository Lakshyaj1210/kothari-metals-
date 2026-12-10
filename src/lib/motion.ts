export const MOTION_EASE = {
  /** Smooth industrial deceleration */
  outExpo: [0.22, 1, 0.36, 1] as const,
  /** Crisp UI transition */
  inOutCubic: [0.65, 0, 0.35, 1] as const,
  /** GSAP equivalents */
  gsapOut: 'power3.out',
  gsapInOut: 'power3.inOut',
  gsapExpoOut: 'expo.out',
} as const;

export const MOTION_DURATION = {
  fast: 0.25,
  normal: 0.55,
  slow: 0.85,
  panelFallIn: 0.48,
  panelFallOut: 0.56,
  introMax: 1.4,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

export const MOTION_MEDIA = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  finePointer: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOTION_MEDIA.reduced).matches;
}

export function isFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOTION_MEDIA.finePointer).matches;
}
