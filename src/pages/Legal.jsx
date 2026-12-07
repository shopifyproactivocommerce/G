import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LEGAL_DETAILS, legalDocs } from '../config/legal.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Footer from '../components/Footer.jsx';
import RollText from '../components/RollText.jsx';
import { GridLines } from '../components/Ui.jsx';

const IDS = legalDocs.map((d) => d.id);
const fromHash = (hash) => {
  const id = (hash || '').replace('#', '');
  return IDS.includes(id) ? id : IDS[0];
};

/** Renders **bold** and turns email addresses into mailto links. */
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return (
      <Fragment key={i}>
        {part.split(/([\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi).map((bit, j) =>
          /@/.test(bit) && /^[\w.+-]+@[\w-]+\.[\w.-]+$/i.test(bit) ? (
            <a key={j} href={`mailto:${bit}`}>
              {bit}
            </a>
          ) : (
            bit
          ),
        )}
      </Fragment>
    );
  });
}

function Blocks({ blocks }) {
  return blocks.map((b, i) =>
    b.ul ? (
      <ul key={i}>
        {b.ul.map((li) => (
          <li key={li}>
            <Rich text={li} />
          </li>
        ))}
      </ul>
    ) : (
      <p key={i}>
        <Rich text={b.p} />
      </p>
    ),
  );
}

/**
 * Legal information (reference: aerukart.com/legal): Accessibility Statement,
 * Privacy Policy, Terms & Conditions as tabs. Content: src/config/legal.js.
 * The active tab is kept in the URL hash (#accessibility, #privacy, #terms).
 */
export default function Legal() {
  const ref = useRef(null);
  const tabRefs = useRef([]);
  const { hash } = useLocation();
  // Start on the prerendered default; the hash is applied after hydration.
  const [active, setActive] = useState(IDS[0]);
  const doc = legalDocs.find((d) => d.id === active);
  const animate = useRef(false);
  useSeo('/legal');
  usePageReveal(ref);

  // Follow the hash (footer links, back/forward). The very first sync is instant.
  useEffect(() => {
    setActive(fromHash(hash));
  }, [hash]);
  useEffect(() => {
    const t = setTimeout(() => (animate.current = true), 0);
    return () => clearTimeout(t);
  }, []);

  const select = (id) => {
    setActive(id);
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
  };

  const onKeyDown = (e, i) => {
    const keys = { ArrowRight: (i + 1) % IDS.length, ArrowLeft: (i - 1 + IDS.length) % IDS.length, Home: 0, End: IDS.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(IDS[keys[e.key]]);
    tabRefs.current[keys[e.key]]?.focus();
  };

  // Smooth content change between tabs (skipped on first render / reduced motion).
  useEffect(() => {
    if (!animate.current || prefersReducedMotion()) return undefined;
    const root = ref.current;
    const tween = gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .fromTo(root.querySelectorAll('.legal-title .line'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.08 })
      .fromTo(
        root.querySelectorAll('.legal-group:not([hidden]) .legal-section'),
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, clearProps: 'transform,opacity' },
        0.08,
      );
    return () => tween.kill();
  }, [active]);

  return (
    <div className="page page--legal" ref={ref}>
      <main id="main" tabIndex={-1} className="legal-page">
        <GridLines />
        <header className="legal-intro">
          <p className="section-label" data-hero-copy="">
            Gaurav Shukla / Information
          </p>
          <h1 className="legal-title">
            <span className="line-mask">
              <span className="line" data-hero-line="">
                {doc.title[0]}
              </span>
            </span>
            <span className="line-mask">
              <em className="line serif" data-hero-line="">
                {doc.title[1]}
              </em>
            </span>
          </h1>
        </header>

        <div className="legal-navigation" role="tablist" aria-label="Legal information" data-hero-copy="">
          {legalDocs.map((d, i) => (
            <button
              key={d.id}
              ref={(el) => (tabRefs.current[i] = el)}
              type="button"
              role="tab"
              id={`legal-tab-${d.id}`}
              aria-controls={`legal-panel-${d.id}`}
              aria-selected={active === d.id}
              tabIndex={active === d.id ? 0 : -1}
              onClick={() => select(d.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <RollText>{d.tab}</RollText>
            </button>
          ))}
        </div>

        {legalDocs.map((d) => (
          <div
            key={d.id}
            className="legal-group"
            role="tabpanel"
            id={`legal-panel-${d.id}`}
            aria-labelledby={`legal-tab-${d.id}`}
            tabIndex={0}
            hidden={active !== d.id}
          >
            <section className="legal-section">
              <p className="legal-updated">Last updated: {LEGAL_DETAILS.lastUpdated}</p>
              <div>
                <Blocks blocks={d.intro} />
              </div>
            </section>
            {d.sections.map((s) => (
              <section className="legal-section" key={s.title}>
                <h2>{s.title}</h2>
                <div>
                  <Blocks blocks={s.blocks} />
                </div>
              </section>
            ))}
          </div>
        ))}
      </main>
      <Footer />
    </div>
  );
}
