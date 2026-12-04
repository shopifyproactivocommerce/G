import { useRef, useState } from 'react';
import { storyChapters, storyIntro } from '../../config/content.js';
import { gsap } from '../../lib/gsap.js';
import { createStoryController, storyDistance } from '../../animations/story.js';
import { useIsomorphicLayoutEffect } from '../../hooks/useGsap.js';
import Button from '../../components/Button.jsx';
import { Runs } from '../../components/Ui.jsx';
import Hero from './Hero.jsx';

const POSTER = '/assets/gmark/gmark-poster.webp';
const POSTER_MOBILE = '/assets/gmark/gmark-poster-mobile.webp';
const CHAPTERS = [storyIntro, ...storyChapters];

/**
 * Homepage hero + scroll story (reference: aerukart.com "hero-stage").
 *
 * Desktop: one sticky stage. Scrolling fades the hero out, darkens the
 * background, grows the 3D G in, brings the intro chapter up from below, then
 * runs the left / right chapter story. See src/animations/story.js.
 * Mobile & reduced motion: hero, then stacked chapters with a static G render
 * (no WebGL download).
 */
export default function Story() {
  const sectionRef = useRef(null);
  const [ready, setReady] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const q = (s) => section.querySelector(s);
    const mm = gsap.matchMedia();

    // ── Hero light tubes (reference: yogya.ai hero) ─────────────────────────
    // Loads on the first interaction, never with reduced motion.
    // On desktop the scroll story fades/pauses it via onHeroFx.
    let tubes = null;
    let tubesWanted = true;
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let disposed = false;
      let started = false;
      const fx = q('.hero__fx');
      const canvas = q('.hero__tubes');
      const start = () => {
        if (started || disposed) return;
        started = true;
        triggers.abort();
        import('../../three/hero-tubes.js')
          .then(({ mountHeroTubes }) => {
            if (disposed) return;
            tubes = mountHeroTubes(canvas);
            tubes.setActive(tubesWanted);
            requestAnimationFrame(() => fx.classList.add('is-on'));
          })
          .catch(() => {
            tubes = null; // WebGL unavailable → plain hero.
          });
      };
      const triggers = new AbortController();
      const once = { passive: true, once: true, signal: triggers.signal };
      // Started by the visitor's first interaction (on desktop: the first mouse
      // movement), so the WebGL work never competes with the initial page load.
      ['pointermove', 'scroll', 'wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, start, once));

      // Clicking the hero background swaps to the reference's alternate palette.
      const hero = q('.hero');
      const onClick = (e) => {
        if (!e.target.closest('a, button, input, select, textarea')) tubes?.swapPalette();
      };
      hero.addEventListener('click', onClick);

      return () => {
        disposed = true;
        triggers.abort();
        hero.removeEventListener('click', onClick);
        fx.classList.remove('is-on');
        tubes?.dispose();
        tubes = null;
      };
    });

    mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
      let scene = null;
      let disposed = false;
      let loading = false;
      const object = q('.gmark');

      const controller = createStoryController({
        section,
        stage: q('.story__stage'),
        heroCopy: q('.hero__content'),
        heroBelow: [q('.logo-strip')],
        heroBg: q('.story__hero-bg'),
        heroFx: q('.hero__fx'),
        onHeroFx: (on) => {
          if (on === tubesWanted) return;
          tubesWanted = on;
          tubes?.setActive(on);
        },
        texts: [...section.querySelectorAll('.story-chapter__text')],
        slots: [...section.querySelectorAll('.story-chapter__slot')],
        object,
        glow: q('.story__glow'),
        orbit: q('.gmark__orbit'),
        onPose: (pitch, yaw, visible) => {
          if (!scene || visible <= 0.001) return;
          scene.setRotation(pitch, yaw);
          scene.render();
        },
      });

      // WebGL loads on the first sign of interaction (scroll / wheel / pointer),
      // like the reference. The G is invisible at the top of the page anyway.
      const load = () => {
        if (loading || disposed) return;
        loading = true;
        removeTriggers.abort();
        import('../../three/gmark-scene.js')
          .then(({ createGMarkScene }) => {
            if (disposed) return;
            scene = createGMarkScene(q('.gmark__canvas'));
            scene.resize(object.offsetWidth, object.offsetHeight);
            controller.invalidate();
            requestAnimationFrame(() => !disposed && setReady(true));
          })
          .catch(() => {
            scene = null; // WebGL unavailable → the poster stays.
          });
      };
      const removeTriggers = new AbortController();
      const opts = { passive: true, once: true, signal: removeTriggers.signal };
      if (window.scrollY > 0) load();
      else ['scroll', 'wheel', 'touchmove', 'pointermove', 'keydown'].forEach((t) => window.addEventListener(t, load, opts));

      return () => {
        disposed = true;
        removeTriggers.abort();
        controller.destroy();
        tubesWanted = true;
        tubes?.setActive(true);
        scene?.dispose();
        scene = null;
        setReady(false);
      };
    });

    // Mobile: hero copy drifts up and fades as it scrolls away; the static G
    // renders float gently.
    mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.to([q('.hero__content'), q('.hero__rail'), q('.logo-strip')], {
        y: (i) => (i === 0 ? -100 : 16),
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: q('.hero'), start: 'top top', end: 'bottom top', scrub: true },
      });
      section.querySelectorAll('.story-chapter__slot img').forEach((img) => {
        gsap.fromTo(
          img,
          { y: 36, rotate: -5 },
          { y: -36, rotate: 5, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: 1.2 } },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="story" ref={sectionRef} style={{ '--story-d': storyDistance(CHAPTERS.length) }}>
      <div className="story__stage">
        <div className="story__hero-bg" aria-hidden="true" />
        <div className="story__glow" aria-hidden="true" />

        <Hero />

        <div className={`gmark${ready ? ' is-ready' : ''}`}>
          <img className="gmark__poster" src={POSTER} alt="" width="520" height="520" decoding="async" fetchpriority="low" />
          <canvas className="gmark__canvas" aria-hidden="true" />
          <button
            type="button"
            className="gmark__orbit"
            disabled={!ready}
            tabIndex={-1}
            aria-label="Rotate the 3D G logo: drag or use the arrow keys. Press Enter to reset."
          />
        </div>

        <div className="story__chapters">
          {CHAPTERS.map((ch, i) => (
            <article key={ch.id} className={`story-chapter story-chapter--${ch.layout}`}>
              <div className="story-chapter__slot" aria-hidden="true">
                <img src={POSTER_MOBILE} alt="" width="240" height="240" loading="lazy" decoding="async" />
              </div>
              <div className="story-chapter__text" data-reveal="mobile">
                <h2 className="story-chapter__title">
                  <span className="story-chapter__line">
                    <Runs runs={ch.title} />
                  </span>
                  <span className="story-chapter__line">
                    <Runs runs={ch.titleLine2} />
                  </span>
                </h2>
                <p className="story-chapter__body">{ch.body}</p>
                {ch.button && (
                  <div className="story-chapter__cta">
                    <Button {...(ch.button.to ? { to: ch.button.to } : { href: ch.button.href })} variant={i === 0 ? 'secondary' : 'primary'}>
                      {ch.button.label}
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
