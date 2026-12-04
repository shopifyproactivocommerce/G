import { useEffect, useLayoutEffect } from 'react';
import { gsap, isBrowser } from '../lib/gsap.js';

export const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

/**
 * Runs GSAP code inside a gsap.context scoped to `scopeRef`, so every tween,
 * timeline, ScrollTrigger and matchMedia created in `setup` is reverted
 * automatically when the component unmounts or `deps` change.
 *
 * `setup` may return a cleanup function for non-GSAP resources (listeners…).
 */
export function useGsap(setup, deps = [], scopeRef) {
  useIsomorphicLayoutEffect(() => {
    let cleanup;
    const ctx = gsap.context((self) => {
      cleanup = setup(self);
    }, scopeRef?.current ?? undefined);
    return () => {
      if (typeof cleanup === 'function') cleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
