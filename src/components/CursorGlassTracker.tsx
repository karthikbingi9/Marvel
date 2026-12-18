import { useEffect } from 'react';
import { useNexus } from '../context/NexusContext';

export function CursorGlassTracker() {
  const { lowPerfMode, cinematicEffectsEnabled } = useNexus();

  useEffect(() => {
    if (lowPerfMode || !cinematicEffectsEnabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let nextX = 50;
    let nextY = 25;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      nextX = Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100);
      nextY = Math.round((e.clientY / Math.max(1, window.innerHeight)) * 100);
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--cursor-x', `${nextX}%`);
        document.documentElement.style.setProperty('--cursor-y', `${nextY}%`);
        rafId = 0;
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lowPerfMode, cinematicEffectsEnabled]);

  return null;
}
