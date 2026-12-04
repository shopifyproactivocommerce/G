import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap.js';
import { scrollPageTo, startPageScroll, stopPageScroll } from '../lib/scroll.js';
import { useIsomorphicLayoutEffect } from '../hooks/useGsap.js';
import Logo from './Logo.jsx';

/**
 * Tile page transition + first-load preloader.
 *
 *  Enter (leaving a page): 14 vertical tiles grow from the bottom, centre-out
 *    trail (cyan) then cover (dark): 0.36s, stagger 0.014 from centre, power3.inOut
 *  Exit (revealing the new page): covers + trails collapse to the top
 *    0.52s, stagger 0.016 from centre, power3.inOut — brand fades 0.22s power2.in
 */

const TILE_COUNT = 14;

const TransitionContext = createContext({
  go: () => {},
  whenRevealed: (cb) => {
    cb();
    return () => {};
  },
});

export const usePageTransition = () => useContext(TransitionContext);

export function TransitionProvider({ children }) {
  const overlayRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const revealed = useRef(false);
  const queue = useRef(new Set());
  const pendingPath = useRef(null);
  const pendingHash = useRef('');
  const busy = useRef(false);
  const timeline = useRef(null);

  const flushRevealed = useCallback(() => {
    revealed.current = true;
    const callbacks = [...queue.current];
    queue.current.clear();
    callbacks.forEach((cb) => cb());
  }, []);

  const whenRevealed = useCallback((cb) => {
    if (revealed.current) {
      cb();
      return () => {};
    }
    queue.current.add(cb);
    return () => queue.current.delete(cb);
  }, []);

  const parts = () => {
    const el = overlayRef.current;
    return {
      el,
      trails: el.querySelectorAll('.transition-trail'),
      covers: el.querySelectorAll('.transition-cover'),
      brand: el.querySelector('.transition-brand'),
    };
  };

  /** Collapse the tiles and reveal the page underneath. */
  const reveal = useCallback(() => {
    const { el, trails, covers, brand } = parts();
    timeline.current?.kill();
    gsap.killTweensOf(brand);
    timeline.current = gsap
      .timeline({
        onStart: () => gsap.delayedCall(0.12, flushRevealed),
        onComplete: () => {
          el.style.visibility = 'hidden';
          el.classList.remove('is-covered');
          busy.current = false;
          startPageScroll();
        },
      })
      .to(brand, { opacity: 0, scale: 0.94, duration: 0.22, ease: 'power2.in' })
      .to(covers, { scaleY: 0, transformOrigin: 'top', duration: 0.52, stagger: { each: 0.016, from: 'center' }, ease: 'power3.inOut' }, 0.1)
      .to(trails, { scaleY: 0, transformOrigin: 'top', duration: 0.52, stagger: { each: 0.016, from: 'center' }, ease: 'power3.inOut' }, 0.124);
  }, [flushRevealed]);

  // First load: the overlay is server-rendered "covered" (CSS) and acts as the preloader.
  useIsomorphicLayoutEffect(() => {
    const { el, trails, covers } = parts();
    if (prefersReducedMotion()) {
      el.style.visibility = 'hidden';
      el.classList.remove('is-covered');
      flushRevealed();
      return undefined;
    }
    gsap.set([...trails, ...covers], { scaleY: 1 });
    stopPageScroll();
    let cancelled = false;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    // Fonts are preloaded and have metric-matched fallbacks, so don't hold the page for long.
    const maxWait = new Promise((r) => setTimeout(r, 180));
    Promise.race([fontsReady, maxWait]).then(() => {
      if (!cancelled) requestAnimationFrame(reveal);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Navigate with the tile transition. */
  const go = useCallback(
    (to) => {
      const url = new URL(typeof to === 'string' ? to : to.pathname, window.location.origin);
      const target = url.pathname;
      if (busy.current) return;
      if (target === window.location.pathname) {
        const el = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
        scrollPageTo(el || 0);
        return;
      }
      if (prefersReducedMotion()) {
        navigate(to);
        return;
      }
      busy.current = true;
      revealed.current = false;
      stopPageScroll();
      const { el, trails, covers, brand } = parts();
      el.style.visibility = 'visible';
      timeline.current?.kill();
      timeline.current = gsap
        .timeline({
          onComplete: () => {
            gsap.to(brand, { opacity: 0.55, duration: 0.75, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            pendingPath.current = target;
            pendingHash.current = url.hash;
            navigate(to);
          },
        })
        .fromTo(trails, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: 0.36, stagger: { each: 0.014, from: 'center' }, ease: 'power3.inOut' })
        .fromTo(covers, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: 0.36, stagger: { each: 0.014, from: 'center' }, ease: 'power3.inOut' }, 0.018)
        .fromTo(brand, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }, 0.29);
    },
    [navigate],
  );

  // New route rendered behind the covered overlay → jump to top and reveal it.
  useIsomorphicLayoutEffect(() => {
    if (pendingPath.current === pathname) {
      pendingPath.current = null;
      scrollPageTo(0, true);
      window.scrollTo(0, 0);
      ScrollTrigger.refresh();
      const hash = pendingHash.current;
      pendingHash.current = '';
      const anchor = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (anchor) {
        const top = anchor.getBoundingClientRect().top + window.scrollY - 24;
        scrollPageTo(top, true);
        window.scrollTo(0, top);
      }
      requestAnimationFrame(reveal);
    } else if (revealed.current) {
      // Back / forward navigation: no overlay, just start at the top.
      scrollPageTo(0, true);
    }
  }, [pathname]);

  useEffect(() => () => timeline.current?.kill(), []);

  const value = useMemo(() => ({ go, whenRevealed }), [go, whenRevealed]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div className="page-transition is-covered" aria-hidden="true" ref={overlayRef}>
        <div className="transition-tiles">
          {Array.from({ length: TILE_COUNT }, (_, i) => (
            <span className="transition-tile" key={i}>
              <span className="transition-trail" />
              <span className="transition-cover" />
            </span>
          ))}
        </div>
        <div className="transition-brand">
          <Logo />
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

/** Internal link that plays the tile transition. Modifier-clicks behave normally. */
export function TransitionLink({ to, onClick, children, ...rest }) {
  const { go } = usePageTransition();
  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  return (
    <Link to={to} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
