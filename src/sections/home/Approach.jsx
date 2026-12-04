import { useRef, useState } from 'react';
import { services } from '../../config/content.js';
import { links } from '../../config/site.js';
import { gsap } from '../../lib/gsap.js';
import { useGsap } from '../../hooks/useGsap.js';
import Button from '../../components/Button.jsx';
import { ArrowUpRight } from '../../components/Icons.jsx';
import { RevealImage } from '../../components/Picture.jsx';
import { TransitionLink } from '../../components/PageTransition.jsx';
import { Runs, SectionLabel, Tag } from '../../components/Ui.jsx';

const isRealLink = (href) => Boolean(href) && href !== '#';

/** Project card: a real link once a URL is configured, otherwise a plain block. */
function CardWrapper({ href, children }) {
  if (!isRealLink(href)) return <div className="project-card">{children}</div>;
  return (
    <a className="project-card" href={href} {...(/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

/** Figma "08 · My Approach". */
export default function Approach() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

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
          <CardWrapper href={links.willowBoutique}>
            <RevealImage
              className="project-card__media"
              name="willow-boutique"
              widths={[560, 1120]}
              sizes="(max-width: 800px) calc(100vw - 32px), 560px"
              alt="Willow Boutique model wearing a cowboy hat and a 'Darlin' graphic tee"
              width="560"
              height="315"
              hover={{ zoom: 1 }}
              cursor={isRealLink(links.willowBoutique)}
            >
              <span className="project-card__tags">
                <Tag>Shopify Plus</Tag>
              </span>
            </RevealImage>
            <p className="project-card__caption" data-reveal="">
              <span>Willow Boutique</span>
              <ArrowUpRight size={15} />
            </p>
          </CardWrapper>
        </div>

        <div className="approach__right">
          <p className="approach__intro" data-reveal="">
            Every project starts with an audit, not assumptions. I map what’s costing you traffic and sales, fix the
            foundations first, then build for growth.
          </p>
          <ul className="service-list" onMouseLeave={() => setActive(0)}>
            {services.map((s, i) => (
              <li key={s.id} data-reveal="">
                <TransitionLink
                  to={`/services#${s.id}`}
                  className={`service-list__item${active === i ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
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
