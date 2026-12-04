import { useRef } from 'react';
import { links } from '../config/site.js';
import { testimonials } from '../config/testimonials.js';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Button from '../components/Button.jsx';
import Footer from '../components/Footer.jsx';
import VideoCard from '../components/VideoCard.jsx';
import { SocialIcon } from '../components/Icons.jsx';
import { GridLines, Line, SectionLabel } from '../components/Ui.jsx';

const ext = (href) => (/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

function Testimonial({ t }) {
  return (
    <article className="testimonial">
      <VideoCard testimonial={t} shape="portrait" sizes="(max-width: 800px) 100vw, 520px" />
      <blockquote className="testimonial__quote" data-reveal="">
        <p>“{t.quote}”</p>
      </blockquote>
      <p className="testimonial__meta" data-reveal="">
        <span className="testimonial__name">{t.name}</span>
        <span className="testimonial__brand">{t.brand}</span>
      </p>
    </article>
  );
}

/** Figma "Video Testimonials Page · Desktop (1440) · Version A style". */
export default function Reviews() {
  const ref = useRef(null);
  useSeo('/reviews');
  usePageReveal(ref);

  const left = testimonials.filter((_, i) => i % 2 === 0);
  const right = testimonials.filter((_, i) => i % 2 === 1);

  return (
    <div className="page page--reviews" ref={ref}>
      <main id="main" tabIndex={-1}>
        <section className="page-intro">
          <div className="page-intro__row">
            <div className="page-intro__left">
              <SectionLabel data-hero-copy="">Video reviews</SectionLabel>
              <h1 className="page-intro__title page-intro__title--reviews">
                <Line>In their</Line>
                <Line>
                  <em className="serif">words.</em>
                </Line>
              </h1>
            </div>
            <div className="page-intro__right">
              <p className="body-l" data-hero-copy="">
                Founders and teams I’ve worked with, on camera, talking about their stores in their own words.
              </p>
              <p className="body-s muted" data-hero-copy="">
                Rated 5 Stars&nbsp;&nbsp;|&nbsp;&nbsp;Based on Clutch, GoodFirms and Shopify
              </p>
            </div>
          </div>
        </section>

        <section className="testimonials" aria-label="Video testimonials">
          <div className="testimonials__col">
            {left.map((t) => (
              <Testimonial t={t} key={t.id} />
            ))}
          </div>
          <div className="testimonials__col testimonials__col--offset">
            {right.map((t) => (
              <Testimonial t={t} key={t.id} />
            ))}
          </div>
        </section>

        <section className="written-reviews" aria-label="Written reviews">
          <GridLines />
          <div className="written-reviews__bar" data-reveal="">
            <a className="icon-button" href={links.clutch} aria-label="Clutch" {...ext(links.clutch)}>
              <SocialIcon id="clutch" />
            </a>
            <a className="icon-button" href={links.goodfirms} aria-label="GoodFirms" {...ext(links.goodfirms)}>
              <SocialIcon id="goodfirms" />
            </a>
            <p className="body-l">Prefer reading? Written reviews live on Clutch and GoodFirms.</p>
            <Button href={links.clutchReviews} variant="secondary" className="written-reviews__cta">
              Read reviews on Clutch
            </Button>
          </div>
        </section>
      </main>
      <Footer title="Ready to be" titleSerif="the next one?" />
    </div>
  );
}
