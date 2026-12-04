import { gsap, ScrollTrigger, isMobileViewport } from '../lib/gsap.js';

/** Image tile reveal: 6×4 grid of tiles fading out column-first, row by row. */
export const imageRevealTiming = {
  duration: 0.24,
  ease: 'power2.out',
  stagger: (i) => (i % 6) * 0.045 + 0.075 * Math.floor(i / 6),
};

export function createImageReveal(figure, mask) {
  gsap.set(mask, { display: 'grid' });
  gsap.set(mask.children, { opacity: 1 });
  return gsap
    .timeline({ paused: true })
    .to(mask.children, { opacity: 0, ...imageRevealTiming })
    .fromTo(figure, { '--image-reveal': 0 }, { '--image-reveal': 1, duration: 0.69, ease: 'none' }, 0)
    .set(mask, { display: 'none' });
}

/** Resolves true once `img` is loaded and decoded (false if it fails or is aborted). */
export async function waitForImage(img, signal) {
  if (!img || signal?.aborted) return false;
  if (!img.complete) {
    await new Promise((resolve) => {
      const done = () => {
        img.removeEventListener('load', done);
        img.removeEventListener('error', done);
        signal?.removeEventListener('abort', done);
        resolve();
      };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      signal?.addEventListener('abort', done, { once: true });
    });
  }
  if (signal?.aborted) return false;
  await img.decode?.().catch(() => {});
  return !signal?.aborted && img.naturalWidth > 0;
}

/** Like waitForImage, but also accepts a <video> (resolves once a frame is available). */
export async function waitForMedia(el, signal) {
  if (!el) return false;
  if (el.tagName !== 'VIDEO') return waitForImage(el, signal);
  if (el.readyState >= 2) return true;
  return new Promise((resolve) => {
    const done = (ok) => {
      clearTimeout(timer);
      el.removeEventListener('loadeddata', onData);
      el.removeEventListener('error', onFail);
      signal?.removeEventListener('abort', onFail);
      resolve(ok && !signal?.aborted);
    };
    const onData = () => done(true);
    const onFail = () => done(false);
    const timer = setTimeout(onFail, 8000); // never leave the reveal mask up
    el.addEventListener('loadeddata', onData, { once: true });
    el.addEventListener('error', onFail, { once: true });
    signal?.addEventListener('abort', onFail, { once: true });
  });
}

/**
 * Hero / page-intro timeline.
 *   [data-hero-line]   masked heading lines  → slide up from 110%
 *   [data-hero-copy]   paragraphs & buttons  → fade up 16px
 *   [data-hero-object] large visual          → fade in
 */
export function playIntro(scope, delay = 0) {
  const lines = scope.querySelectorAll('[data-hero-line]');
  const copy = scope.querySelectorAll('[data-hero-copy]');
  const objects = scope.querySelectorAll('[data-hero-object]');
  if (!lines.length && !copy.length && !objects.length) return null;

  // Reloaded half-way down the page: show immediately, no intro.
  if (window.scrollY > window.innerHeight / 2) {
    gsap.set([...lines, ...copy, ...objects], { opacity: 1 });
    return null;
  }

  return gsap
    .timeline({ delay, defaults: { ease: 'power3.out' } })
    .fromTo(lines, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.14, clearProps: 'transform' }, 0)
    .fromTo(copy, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, clearProps: 'transform' }, 0.32)
    .fromTo(objects, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0.18);
}

/**
 * Scroll reveals for a page. Must run inside a gsap.context (see usePageReveal).
 *   [data-reveal]        fade up 26px (18px mobile), batched at 92 % of the viewport
 *   [data-reveal-image]  figure with an .image-mask → tile reveal at 90 %
 *   [data-reveal-clip]   card unclips from inset(12% 0) at 94 %
 */
export function setupScrollReveals(scope, { delay = 0, signal } = {}) {
  const blocks = gsap.utils.toArray('[data-reveal]', scope);
  const offset = isMobileViewport() ? 18 : 26; // reference: 26px desktop / 18px mobile
  const pending = new Set();
  const inView = [];
  const below = [];

  const mobile = isMobileViewport();
  for (const el of blocks) {
    // data-reveal="mobile" → only on small screens (desktop has its own choreography).
    if (el.dataset.reveal === 'mobile' && !mobile) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.height || rect.bottom <= 0) continue;
    pending.add(el);
    (rect.top < window.innerHeight * 0.92 ? inView : below).push(el);
  }
  gsap.set([...pending], { opacity: 0, y: offset });

  const reveal = (els, d = 0) => {
    const list = els.filter((el) => pending.delete(el));
    if (!list.length) return;
    gsap.to(list, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      delay: d,
      stagger: { amount: Math.min(0.32, (list.length - 1) * 0.085) },
      ease: 'power3.out',
      overwrite: 'auto',
      clearProps: 'opacity,transform',
    });
  };

  reveal(inView, delay);
  if (below.length) {
    ScrollTrigger.batch(below, { start: 'top 92%', once: true, interval: 0.075, batchMax: 4, onEnter: (els) => reveal(els) });
  }

  // Keyboard users must never tab into invisible content.
  const onFocus = (e) => {
    for (const el of pending) {
      if (el.contains(e.target)) {
        pending.delete(el);
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'opacity,transform' });
      }
    }
  };
  document.addEventListener('focusin', onFocus);

  gsap.utils.toArray('[data-reveal-image]', scope).forEach((figure) => {
    const mask = figure.querySelector('.image-mask');
    const media = figure.querySelector('img, video');
    if (!mask) return;
    const tl = createImageReveal(figure, mask);
    ScrollTrigger.create({
      trigger: figure,
      start: 'top 90%',
      once: true,
      onEnter: async () => {
        const ok = media ? await waitForMedia(media, signal) : false;
        if (signal?.aborted) return;
        if (ok) tl.play();
        else tl.progress(1);
      },
    });
  });

  gsap.utils.toArray('[data-reveal-clip]', scope).forEach((card) => {
    gsap.fromTo(
      card,
      { clipPath: 'inset(12% 0 12% 0)', opacity: 0.35, y: 32 },
      {
        clipPath: 'inset(0% 0 0% 0)',
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 94%', once: true },
        clearProps: 'clipPath,opacity,transform',
      },
    );
  });

  return () => document.removeEventListener('focusin', onFocus);
}
