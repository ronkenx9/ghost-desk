// Reduced-motion helpers.

import { useEffect, useState } from "react";

/**
 * Returns true if the user has requested reduced motion.
 * Updates reactively if the preference changes.
 */
export function useReducedMotion(): boolean {
  const mq =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  const [reduced, setReduced] = useState(() => mq?.matches ?? false);

  useEffect(() => {
    if (!mq) return;
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [mq]);

  return reduced;
}

/**
 * Returns the CSS duration string to use, respecting reduced motion.
 * Pass the full duration in ms; returns "0ms" or the reduced fallback when
 * reduced motion is on.
 */
export function motionDuration(ms: number, reduced: boolean, fallbackMs = 150): string {
  return reduced ? `${fallbackMs}ms` : `${ms}ms`;
}
