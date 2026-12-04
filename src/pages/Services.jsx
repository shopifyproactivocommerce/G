import { useRef } from 'react';
import { processSteps, services } from '../config/content.js';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import { scrollPageTo } from '../lib/scroll.js';
import Footer from '../components/Footer.jsx';
import { RevealImage } from '../components/Picture.jsx';
import { GridLines, Line, SectionLabel, Tag } from '../components/Ui.jsx';

/** Figma "Services Page · Desktop (1440) · Version A style". */
export default function Services() {
  const ref = useRef(null);
  useSeo('/services');
  usePageReveal(ref);

  const jump = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    scrollPageTo(el);
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="page page--services" ref={ref}>
      <main id="main" tabIndex={-1}>
        <section className="page-intro">
          <div className="page-intro__row">
            <div className="page-intro__left">
              <SectionLabel data-hero-copy="">Services</SectionLabel>
              <h1 className="page-intro__title page-intro__title--services">
                <Line>What I do.</Line>
                <Line>
                  <em className="serif">How I work.</em>
                </Line>
              </h1>
            </div>
            <div className="page-intro__right">
              <p className="body-l" data-hero-copy="">
                Every project starts with an audit, not assumptions. I map what’s costing you traffic and sales, fix the
                foundations first, then build for growth.
              </p>
              <p className="body-s muted" data-hero-copy="">
                Store migrations, Shopify builds, technical SEO and GEO, with speed, CRO and maintenance treated as
                standard thinking, not upsells.
              </p>
            </div>
          </div>

          <nav className="service-index" aria-label="Services">
            <ol>
              {services.map((s) => (
                <li key={s.id} data-hero-copy="">
                  <a href={`#${s.id}`} onClick={(e) => jump(e, s.id)}>
                    <span className="service-index__num">{s.index}</span>
                    <span className="service-index__name">{s.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        {services.map((s) => (
          <section className="service" id={s.id} key={s.id} aria-labelledby={`${s.id}-title`}>
            <div className="service__row">
              <div className="service__left">
                <p className="service__num" data-reveal="">
                  {s.index}
                </p>
                <SectionLabel data-reveal="">{s.label}</SectionLabel>
                <h2 className="service__title" id={`${s.id}-title`} data-reveal="">
                  <span>{s.title}</span>
                  <em className="serif">{s.titleSerif}</em>
                </h2>
                <ul className="service__tags" data-reveal="" aria-label="Platforms and skills">
                  {s.tags.map((tag) => (
                    <li key={tag}>
                      <Tag>{tag}</Tag>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="service__right">
                <p className="body-l" data-reveal="">
                  {s.intro}
                </p>
                <RevealImage
                  className="service__media"
                  name={s.image}
                  widths={[640, 1120, 1600]}
                  sizes="(max-width: 800px) calc(100vw - 32px), (max-width: 1440px) 52vw, 760px"
                  alt={s.imageAlt}
                  width="1672"
                  height="941"
                  hover={{ zoom: 1.08 }}
                />
                <div className="included">
                  <p className="section-label" data-reveal="">
                    What’s included
                  </p>
                  <ul>
                    {s.included.map((item) => (
                      <li key={item} data-reveal="">
                        <span className="included__dash" aria-hidden="true">
                          —
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        ))}

        <section className="process" aria-labelledby="process-title">
          <GridLines />
          <div className="process__head">
            <SectionLabel data-reveal="">How a project runs</SectionLabel>
            <h2 className="process__title" id="process-title" data-reveal="">
              <span>From first call</span>
              <em className="serif">to launch day.</em>
            </h2>
          </div>
          <ol className="process__steps">
            {processSteps.map((step) => (
              <li className="process__step" key={step.index} data-reveal="">
                <span className="process__num serif" aria-hidden="true">
                  {step.index}
                </span>
                <h3 className="process__step-title">{step.title}</h3>
                <p className="body-s muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer title="Not sure which" titleSerif="one you need?" />
    </div>
  );
}
