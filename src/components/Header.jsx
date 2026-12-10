import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { navigation } from '../config/site.js';
import { gsap, MOBILE_QUERY } from '../lib/gsap.js';
import { startPageScroll, stopPageScroll } from '../lib/scroll.js';
import { useIsomorphicLayoutEffect } from '../hooks/useGsap.js';
import { TransitionLink } from './PageTransition.jsx';
import Button from './Button.jsx';
import Logo from './Logo.jsx';
import RollText from './RollText.jsx';
import { SocialButtons } from './Ui.jsx';

const ICON_CLOSED = 'M3 7L21 7L21 8.6L3 8.6Z M3 15.4L21 15.4L21 17L3 17Z';
const ICON_OPEN = 'M4.1 5.2L5.2 4.1L19.9 18.8L18.8 19.9Z M18.8 4.1L19.9 5.2L5.2 19.9L4.1 18.8Z';

function MenuIcon({ open }) {
  const pathRef = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.to(pathRef.current, {
      attr: { d: open ? ICON_OPEN : ICON_CLOSED },
      duration: reduce ? 0 : 0.38,
      ease: 'power3.inOut',
    });
    return () => tween.kill();
  }, [open]);
  return (
    <svg className="menu-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path ref={pathRef} d={ICON_CLOSED} fill="currentColor" />
    </svg>
  );
}

export default function Header() {
  const headerRef = useRef(null);
  const menuTl = useRef(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // Close the menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // "Scrolled" state → header gains a backdrop.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Build the mobile menu timeline (bands sweep in from the right, then items slide in).
  useIsomorphicLayoutEffect(() => {
    const root = headerRef.current;
    const mm = gsap.matchMedia();
    mm.add({ mobile: MOBILE_QUERY, reduced: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      if (!ctx.conditions.mobile) return undefined;
      const nav = root.querySelector('.main-nav');
      const bands = root.querySelector('.mobile-menu-bands');
      const trails = bands.querySelectorAll('.transition-trail');
      const covers = bands.querySelectorAll('.transition-cover');
      const items = root.querySelectorAll('.main-nav__link, .menu-extras');
      gsap.set([nav, bands], { autoAlpha: 0, display: 'none' });
      gsap.set([...trails, ...covers], { scaleX: 0, transformOrigin: 'right center' });
      gsap.set(items, { x: 32, opacity: 0 });
      menuTl.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => gsap.set([nav, bands], { autoAlpha: 0, display: 'none' }),
        })
        .set([nav, bands], { autoAlpha: 1, display: (i) => (i === 0 ? 'flex' : 'grid') })
        .to(trails, { scaleX: 1, duration: 0.52, stagger: 0.035, ease: 'power3.inOut' })
        .to(covers, { scaleX: 1, duration: 0.52, stagger: 0.035, ease: 'power3.inOut' }, 0.024)
        .to(items, { x: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' }, 0.44);
      if (ctx.conditions.reduced) menuTl.current.duration(0.001);
      return () => {
        menuTl.current = null;
        setOpen(false);
      };
    });
    return () => mm.revert();
  }, []);

  // Play / reverse + scroll lock + Escape.
  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return undefined;
    if (open) {
      stopPageScroll();
      tl.timeScale(1).play();
    } else if (tl.progress() > 0) {
      tl.timeScale(1.6).reverse();
      startPageScroll();
    }
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        headerRef.current?.querySelector('.menu-toggle')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header ref={headerRef} className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-menu-open' : ''}`}>
      <TransitionLink to="/" className="site-logo" aria-label="Gaurav Shukla, home">
        <Logo />
      </TransitionLink>

      <nav className="main-nav" id="main-nav" aria-label="Main">
        <ul className="main-nav__list">
          {navigation.map((item) => (
            <li key={item.label}>
              {item.to ? (
                <TransitionLink
                  to={item.to}
                  className="main-nav__link"
                  aria-current={pathname === item.to ? 'page' : undefined}
                >
                  <RollText>{item.label}</RollText>
                </TransitionLink>
              ) : (
                <a className="main-nav__link" href={item.href} {...(/^https?:/.test(item.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <RollText>{item.label}</RollText>
                </a>
              )}
            </li>
          ))}
        </ul>
        <div className="menu-extras">
          <Button href="https://calendly.com/proactivocommerce/discovery-call-shopify-partners">Let’s get the ball rolling</Button>
          <SocialButtons />
        </div>
      </nav>

      <Button href="https://calendly.com/proactivocommerce/discovery-call-shopify-partners" className="header-cta">
        Let’s get the ball rolling
      </Button>

      <button
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="main-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <MenuIcon open={open} />
      </button>

      <div className="mobile-menu-bands" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <span className="mobile-menu-band" key={i}>
            <span className="transition-trail" />
            <span className="transition-cover" />
          </span>
        ))}
      </div>
    </header>
  );
}
