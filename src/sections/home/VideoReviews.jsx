import { useEffect, useRef, useState } from 'react';
import { featuredTestimonials } from '../../config/testimonials.js';
import { gsap, prefersReducedMotion } from '../../lib/gsap.js';
import { createImageReveal, waitForMedia } from '../../animations/reveal.js';
import VideoCard from '../../components/VideoCard.jsx';
import { Chevron } from '../../components/Icons.jsx';
import { SectionLabel } from '../../components/Ui.jsx';

const pad = (n) => String(n).padStart(2, '0');

/** Figma "09 · Video Reviews" — homepage carousel of featured testimonials. */
export default function VideoReviews() {
  const items = featuredTestimonials;
  const [index, setIndex] = useState(0);
  const ref = useRef(null);
  const busy = useRef(false);
  const first = useRef(true);
  const t = items[index];

  const goTo = (next) => {
    if (busy.current || next === index || next < 0 || next >= items.length) return;
    const text = ref.current.querySelectorAll('.reviews__animate');
    if (prefersReducedMotion()) {
      setIndex(next);
      return;
    }
    busy.current = true;
    gsap.to(text, {
      y: -12,
      opacity: 0,
      duration: 0.3,
      stagger: 0.04,
      ease: 'power2.in',
      onComplete: () => setIndex(next),
    });
  };

  // Incoming slide: text rises in, cover plays the tile reveal.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const root = ref.current;
    const text = root.querySelectorAll('.reviews__animate');
    const tween = gsap.fromTo(text, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', onComplete: () => (busy.current = false) });
    const figure = root.querySelector('.video-card');
    const mask = figure?.querySelector('.image-mask');
    const media = figure?.querySelector('img, video');
    const abort = new AbortController();
    if (mask && !prefersReducedMotion()) {
      const tl = createImageReveal(figure, mask);
      waitForMedia(media, abort.signal).then((ok) => (ok ? tl.play() : tl.progress(1)));
    }
    return () => {
      abort.abort();
      tween.kill();
      busy.current = false;
    };
  }, [index]);

  if (!t) return null;

  return (
    <section className="reviews" ref={ref} aria-labelledby="reviews-title">
      <div className="reviews__row">
        <div className="reviews__label-col">
          <SectionLabel data-reveal="">Video reviews</SectionLabel>
          <h2 className="reviews__title" id="reviews-title" data-reveal="">
            <span>In their</span>
            <em className="serif">words.</em>
          </h2>
        </div>

        <div className="reviews__carousel" role="group" aria-roledescription="carousel" aria-label="Video testimonials">
          <div data-reveal="">
            <VideoCard key={t.id} testimonial={t} shape="landscape" reveal sizes="(max-width: 800px) 100vw, 764px" />
          </div>
          <div className="reviews__quote-block" aria-live="polite">
            <p className="reviews__mark reviews__animate" aria-hidden="true">
              “
            </p>
            <blockquote className="reviews__quote reviews__animate">
              <p>{t.quote}</p>
            </blockquote>
            <p className="reviews__client reviews__animate">
              <span className="reviews__name">{t.name}</span>
              <span className="reviews__brand">{t.brand}</span>
            </p>
          </div>
          <div className="reviews__controls" data-reveal="">
            <p className="reviews__count" aria-label={`Testimonial ${index + 1} of ${items.length}`}>
              {pad(index + 1)}&nbsp;&nbsp;/&nbsp;&nbsp;{pad(items.length)}
            </p>
            <div className="reviews__arrows">
              <button type="button" className="icon-button icon-button--lg" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous testimonial">
                <Chevron direction="prev" />
              </button>
              <button type="button" className="icon-button icon-button--lg" onClick={() => goTo(index + 1)} disabled={index === items.length - 1} aria-label="Next testimonial">
                <Chevron />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
