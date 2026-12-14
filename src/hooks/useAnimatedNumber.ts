import { useEffect, useState } from 'react';

/**
 * Smoothly animates a numeric KPI value using requestAnimationFrame.
 */
export function useAnimatedNumber(target: number, durationMs: number = 550): number {
  const [display, setDisplay] = useState<number>(target);

  useEffect(() => {
    const startValue = display;
    if (startValue === target) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (target - startValue) * eased);
      setDisplay(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}
