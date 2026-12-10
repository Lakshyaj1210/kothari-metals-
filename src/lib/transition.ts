import { flushSync } from 'react-dom';
import { NavigateFunction, NavigateOptions, To } from 'react-router-dom';
import { getLenisInstance, refreshScrollTriggerOnce } from './gsap';

interface ViewTransitionLike {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
}

export interface TransitionNavigateOptions extends NavigateOptions {
  onBeforeNavigate?: () => void;
  onFinished?: () => void;
}

let activeTransition: ViewTransitionLike | null = null;

export function skipActiveViewTransition(): void {
  if (!activeTransition) return;
  try {
    activeTransition.skipTransition();
  } catch {
    // ignore
  }
  activeTransition = null;
  document.documentElement.removeAttribute('data-transitioning');
  document.documentElement.removeAttribute('data-vt-ready');
}

export function isViewTransitionActive(): boolean {
  return activeTransition !== null;
}

export function afterTransitionReady(cb: () => void): () => void {
  if (typeof document === 'undefined') return () => undefined;
  if (!document.documentElement.hasAttribute('data-transitioning')) {
    const rafId = requestAnimationFrame(cb);
    return () => cancelAnimationFrame(rafId);
  }

  let cancelled = false;
  let rafId = 0;
  const observer = new MutationObserver(() => {
    if (!document.documentElement.hasAttribute('data-transitioning')) {
      observer.disconnect();
      if (!cancelled) {
        rafId = requestAnimationFrame(cb);
      }
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-transitioning'],
  });

  return () => {
    cancelled = true;
    observer.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
  };
}

export function navigateWithTransition(
  navigate: NavigateFunction,
  to: To,
  opts?: TransitionNavigateOptions,
): void {
  const { onBeforeNavigate, onFinished, ...navOpts } = opts ?? {};
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => ViewTransitionLike;
  };
  const lenis = getLenisInstance();

  const scrollTopImmediate = () => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };

  if (!doc.startViewTransition || reduce) {
    navigate(to, navOpts);
    scrollTopImmediate();
    requestAnimationFrame(() => refreshScrollTriggerOnce());
    onFinished?.();
    return;
  }

  // Guard against double navigation while a transition is already active
  if (activeTransition) {
    return;
  }

  const rootEl = document.documentElement;
  rootEl.setAttribute('data-transitioning', '1');
  rootEl.removeAttribute('data-vt-ready');

  onBeforeNavigate?.();

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(() => {
      flushSync(() => {
        navigate(to, navOpts);
      });
      scrollTopImmediate();
    });
  } catch {
    rootEl.removeAttribute('data-transitioning');
    rootEl.removeAttribute('data-vt-ready');
    navigate(to, navOpts);
    scrollTopImmediate();
    requestAnimationFrame(() => refreshScrollTriggerOnce());
    onFinished?.();
    return;
  }

  activeTransition = transition;

  transition.ready
    .then(() => {
      if (activeTransition === transition) {
        rootEl.setAttribute('data-vt-ready', '1');
      }
    })
    .catch(() => undefined);

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (activeTransition === transition) {
        activeTransition = null;
        rootEl.removeAttribute('data-transitioning');
        rootEl.removeAttribute('data-vt-ready');
      }
      requestAnimationFrame(() => refreshScrollTriggerOnce());
      onFinished?.();
    });
}
