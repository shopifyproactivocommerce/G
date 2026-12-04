import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap.js';

/** Single Lenis instance shared by the whole app (null when reduced motion is on). */
let lenis = null;

const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return () => {};

  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, respectReducedMotion: true });
  lenis.on('scroll', ScrollTrigger.update);

  const raf = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll to a number / element. `immediate` jumps without easing. */
export function scrollPageTo(target, immediate = false) {
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { immediate, force: immediate, duration: 1.15, easing: easeOutQuart });
    return;
  }
  const behavior = immediate || prefersReducedMotion() ? 'instant' : 'smooth';
  if (typeof target === 'number') window.scrollTo({ top: target, behavior });
  else target?.scrollIntoView({ behavior });
}

export const stopPageScroll = () => {
  lenis?.stop();
  document.documentElement.classList.add('scroll-locked');
};

export const startPageScroll = () => {
  lenis?.start();
  document.documentElement.classList.remove('scroll-locked');
};

export const getLenis = () => lenis;
