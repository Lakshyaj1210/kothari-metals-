import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { isFinePointer } from '../lib/motion';

export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reduceMotion || !isFinePointer()) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, [reduceMotion]);

  useEffect(() => {
    if (!enabled) return;
    const ring = ringRef.current;
    if (!ring) return;

    let visible = false;
    let interactive = false;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const updateTransform = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;

      const scale = interactive ? 1.25 : 1;
      ring.style.transform = `translate3d(${Math.round(currentX - 16)}px, ${Math.round(currentY - 16)}px, 0) scale(${scale})`;
      ring.style.opacity = visible ? '1' : '0';

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        rafId = requestAnimationFrame(updateTransform);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateTransform);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const el = (e.target as HTMLElement | null)?.closest('a, button, [role="button"], select, input');
      const nextInteractive = Boolean(el);
      if (nextInteractive !== interactive) {
        interactive = nextInteractive;
        ring.dataset.active = interactive ? '1' : '0';
      }
      kick();
    };

    const onPointerLeave = () => {
      visible = false;
      kick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      data-active="0"
      className="pointer-events-none fixed left-0 top-0 z-[95] h-8 w-8 rounded-full border border-amber-400/70 bg-amber-400/5 opacity-0 transition-[border-color,background-color] duration-150 data-[active=1]:border-amber-400 data-[active=1]:bg-amber-400/15"
    />
  );
}
