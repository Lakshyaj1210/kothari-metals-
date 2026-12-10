import type Lenis from 'lenis';

export interface LoadedGsap {
  gsap: typeof import('gsap').default;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
}

let gsapPromise: Promise<LoadedGsap> | null = null;
let lenisInstance: Lenis | null = null;
let refreshScheduled = false;

export function getLenisInstance(): Lenis | null {
  return lenisInstance;
}

export function setLenisInstance(lenis: Lenis | null): void {
  lenisInstance = lenis;
}

/**
 * Dynamically imports GSAP and registers ScrollTrigger once,
 * keeping GSAP out of the critical initial JS bundle.
 */
export function loadGsap(): Promise<LoadedGsap> {
  if (!gsapPromise) {
    gsapPromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([gsapMod, stMod]) => {
        const gsap = gsapMod.default;
        const { ScrollTrigger } = stMod;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      },
    );
  }
  return gsapPromise;
}

export function refreshScrollTriggerOnce(): void {
  if (!gsapPromise || refreshScheduled) return;
  refreshScheduled = true;
  void loadGsap().then(({ ScrollTrigger }) => {
    requestAnimationFrame(() => {
      refreshScheduled = false;
      ScrollTrigger.refresh();
    });
  });
}
