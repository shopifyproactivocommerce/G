import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { playIntro, setupScrollReveals } from '../animations/reveal.js';
import { usePageTransition } from '../components/PageTransition.jsx';
import { useIsomorphicLayoutEffect } from './useGsap.js';

/**
 * Wires a page's intro timeline + scroll reveals. Runs once the page
 * transition (or first-load preloader) starts uncovering the page.
 * Everything is created in a gsap.context and reverted on unmount.
 */
export function usePageReveal(scopeRef) {
  const { whenRevealed } = usePageTransition();

  useIsomorphicLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return undefined;
    const ctx = gsap.context(() => {}, scope);
    const abort = new AbortController();
    let removeFocus;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const unsubscribe = whenRevealed(() => {
        ctx.add(() => {
          playIntro(scope, 0.12);
          removeFocus = setupScrollReveals(scope, { delay: 0.35, signal: abort.signal });
        });
      });
      return unsubscribe;
    });

    // Keep trigger positions right as fonts, images and layout settle
    // (debounced; the observer's initial callback is skipped).
    let timer = 0;
    let lastHeight = scope.offsetHeight;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    const ro = new ResizeObserver(() => {
      const h = scope.offsetHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      refresh();
    });
    ro.observe(scope);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(refresh);

    return () => {
      abort.abort();
      clearTimeout(timer);
      ro.disconnect();
      removeFocus?.();
      mm.revert();
      ctx.revert();
    };
  }, []);
}
