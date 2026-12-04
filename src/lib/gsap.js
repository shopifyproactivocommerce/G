import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const isBrowser = typeof window !== 'undefined';

if (isBrowser) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
}

export const prefersReducedMotion = () =>
  isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Breakpoint shared with CSS (`@media (max-width: 800px)`). */
export const MOBILE_QUERY = '(max-width: 800px)';
export const isMobileViewport = () => isBrowser && window.matchMedia(MOBILE_QUERY).matches;

export { gsap, ScrollTrigger };
