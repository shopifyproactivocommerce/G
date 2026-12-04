import { useRef } from 'react';
import { clientLogos } from '../../config/content.js';
import { links } from '../../config/site.js';
import { gsap } from '../../lib/gsap.js';
import { useGsap } from '../../hooks/useGsap.js';
import Button from '../../components/Button.jsx';
import { Line, SocialButtons } from '../../components/Ui.jsx';

function LogoList({ hidden = false }) {
  return (
    <ul className="logo-strip__list" aria-hidden={hidden || undefined} aria-label={hidden ? undefined : 'Brands I have worked with'}>
      {clientLogos.map((logo) => (
        <li key={logo.name} style={{ '--w': `${logo.width}px` }}>
          <picture>
            <source type="image/avif" srcSet={`/assets/images/${logo.file}.avif`} />
            <img
              src={`/assets/images/${logo.file}.webp`}
              alt={hidden ? '' : logo.name}
              width={logo.width}
              height={logo.height}
              decoding="async"
            />
          </picture>
        </li>
      ))}
    </ul>
  );
}

export default function Hero() {
  const ref = useRef(null);

  // Infinite client-logo marquee (Figma: "Client Logo Strip (marquee)").
  useGsap(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const track = ref.current.querySelector('.logo-strip__track');
        const tween = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
        const strip = ref.current.querySelector('.logo-strip');
        const slow = () => gsap.to(tween, { timeScale: 0.25, duration: 0.6, ease: 'power2.out' });
        const resume = () => gsap.to(tween, { timeScale: 1, duration: 0.6, ease: 'power2.out' });
        strip.addEventListener('pointerenter', slow);
        strip.addEventListener('pointerleave', resume);
        return () => {
          strip.removeEventListener('pointerenter', slow);
          strip.removeEventListener('pointerleave', resume);
        };
      });
      return () => mm.revert();
    },
    [],
    ref,
  );

  return (
    <div className="hero" ref={ref}>
      {/* Cursor-reactive light tubes (background layer, never receives pointer events). Driven from Story.jsx. */}
      <div className="hero__fx" aria-hidden="true">
        <canvas className="hero__tubes" />
      </div>

      <div className="hero__rail">
        <SocialButtons data-hero-copy="" />
      </div>

      <div className="hero__content">
        <h1 className="hero__title">
          <Line>I’m Gaurav Shukla,</Line>
          <Line>
            and they call me <em className="serif">G.</em>
          </Line>
        </h1>
        <p className="hero__body" data-hero-copy="">
          Shopify Expert and SEO specialist. Founder &amp; CEO of Proactivo Commerce, where we’ve built and scaled 3,500+
          Shopify stores.
        </p>
        <p className="hero__trust" data-hero-copy="">
          Trusted by brands featured in Forbes 30 Under 30 and the Inc. 5000
        </p>
        <div data-hero-copy="">
          <Button href={links.booking} variant="secondary">
            Book a discovery call now
          </Button>
        </div>
      </div>

      <div className="logo-strip">
        <div className="logo-strip__track" data-hero-object="">
          <LogoList />
          <LogoList hidden />
        </div>
      </div>
    </div>
  );
}
