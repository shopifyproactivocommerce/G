import { useRef, useState } from 'react';
import { services } from '../../config/content.js';
import { gsap } from '../../lib/gsap.js';
import { useGsap } from '../../hooks/useGsap.js';
import Button from '../../components/Button.jsx';
import ExpertiseShowcase from '../../components/ExpertiseShowcase.jsx';
import { TransitionLink } from '../../components/PageTransition.jsx';
import { Runs, SectionLabel } from '../../components/Ui.jsx';

/** Figma "08 · My Approach". */
export default function Approach() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  // Touch screens have no hover: the first tap selects a tab, a second tap opens the service.
  const touch = useRef(false);

  // Background glow parallax (reference: y -55 → 55, scrub 1.2, desktop only).
  useGsap(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.approach__glow',
          { y: -55 },
          { y: 55, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 } },
        );
      });
      return () => mm.revert();
    },
    [],
    ref,
  );

  return (
    <section className="approach" ref={ref} aria-labelledby="approach-title">
      <div className="approach__glow" aria-hidden="true" />
      <SectionLabel data-reveal="">My approach</SectionLabel>
      <div className="approach__row">
        <div className="approach__left">
          <h2 className="approach__title" id="approach-title" data-reveal="">
            <span>What I do.</span>
            <em className="serif">How I work.</em>
          </h2>
          <ExpertiseShowcase active={active} />
        </div>

        <div className="approach__right">
          <p className="approach__intro" data-reveal="">
            Every project starts with an audit, not assumptions. I map what’s costing you traffic and sales, fix the
            foundations first, then build for growth.
          </p>
          <ul className="service-list">
            {services.map((s, i) => (
              <li key={s.id} data-reveal="">
                <TransitionLink
                  to={`/services#${s.id}`}
                  className={`service-list__item${active === i ? ' is-active' : ''}`}
                  aria-current={active === i ? 'true' : undefined}
                  onPointerDown={(e) => (touch.current = e.pointerType !== 'mouse')}
                  onKeyDown={() => (touch.current = false)}
                  onMouseEnter={() => !touch.current && setActive(i)}
                  onFocus={() => !touch.current && setActive(i)}
                  onClick={(e) => {
                    // Touch: first tap shows this tab's image, a second tap opens the service.
                    if (touch.current && active !== i) {
                      e.preventDefault();
                      setActive(i);
                    }
                  }}
                >
                  <span className="service-list__index">{s.index}</span>
                  <span className="service-list__name">
                    <Runs runs={s.name} />
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
          <p className="approach__note" data-reveal="">
            Store migrations, Shopify builds, technical SEO and GEO, with speed, CRO and maintenance treated as standard
            thinking, not upsells.
          </p>
          <div data-reveal="">
            <Button to="/contact">Coffee over call?</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
