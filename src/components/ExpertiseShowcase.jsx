import { useEffect, useRef, useState } from 'react';
import { expertiseShowcase, services } from '../config/content.js';
import { gsap, prefersReducedMotion } from '../lib/gsap.js';
import { imageRevealTiming, waitForImage } from '../animations/reveal.js';
import { useImageHover, useProjectCursor } from '../hooks/useImageHover.js';
import { useIsomorphicLayoutEffect } from '../hooks/useGsap.js';
import { ArrowUpRight } from './Icons.jsx';
import { ImageAction, ImageMask } from './Picture.jsx';
import { Tag } from './Ui.jsx';

const isRealLink = (href) => Boolean(href) && href !== '#';
const TILES = Array.from({ length: 24 }, (_, i) => ({ col: i % 6, row: Math.floor(i / 6) }));

/**
 * Always the same element type, so switching between a linked and an unlinked
 * tab never re-mounts the card (which would reset the image + reveal mask).
 * Without an href an <a> is not a link: not focusable, not announced as one.
 */
function CardWrapper({ href, children }) {
  const link = isRealLink(href);
  return (
    <a
      className="project-card"
      href={link ? href : undefined}
      {...(link && /^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/**
 * Expertise preview (reference: aerukart.com "My approach"): one image per
 * expertise tab. When the active tab changes, the new image is revealed over
 * the current one in a 6×4 tile pattern (same timing as the site's image
 * reveal). Images: src/config/content.js → expertiseShowcase.
 */
export default function ExpertiseShowcase({ active }) {
  const entries = services.map((s) => ({ id: s.id, ...expertiseShowcase[s.id] }));
  const [failed, setFailed] = useState({});
  const [shown, setShown] = useState(0);
  const [incoming, setIncoming] = useState(null);
  const figureRef = useRef(null);
  const tilesRef = useRef(null);

  // A tab whose image is missing/broken shows image 01 instead.
  const usable = (i) => Boolean(entries[i]?.src) && !failed[i];
  const target = usable(active) ? active : 0;
  const display = entries[incoming ?? shown];

  useImageHover(figureRef, { zoom: 1, imgSelector: '.expertise-frame.is-active img' });
  useProjectCursor(figureRef, isRealLink(display.href));

  // Start a transition once the previous one has finished and the image is ready.
  useEffect(() => {
    if (incoming !== null || target === shown) return undefined;
    const img = figureRef.current?.querySelectorAll('.expertise-frame img')[target];
    const abort = new AbortController();
    waitForImage(img, abort.signal).then((ok) => {
      if (abort.signal.aborted) return;
      if (ok) setIncoming(target);
      else setFailed((f) => ({ ...f, [target]: true }));
    });
    return () => abort.abort();
  }, [target, shown, incoming]);

  // Tile reveal of the incoming image.
  useIsomorphicLayoutEffect(() => {
    if (incoming === null) return undefined;
    const finish = () => {
      setShown(incoming);
      setIncoming(null);
    };
    if (prefersReducedMotion() || !tilesRef.current) {
      finish();
      return undefined;
    }
    const tween = gsap.fromTo(tilesRef.current.children, { opacity: 0 }, { opacity: 1, ...imageRevealTiming, onComplete: finish });
    return () => tween.kill();
  }, [incoming]);

  return (
    <CardWrapper href={display.href}>
      <figure
        ref={figureRef}
        className={`reveal-image project-card__media expertise-preview${isRealLink(display.href) ? ' has-cursor' : ''}`}
        data-reveal-image=""
      >
        {entries.map((e, i) =>
          e.src ? (
            <div className={`expertise-frame${i === shown ? ' is-active' : ''}`} key={e.id} aria-hidden={i === shown ? undefined : true}>
              <img
                className="reveal-image__img"
                src={e.src}
                alt={i === shown ? e.alt || '' : ''}
                width="1120"
                height="630"
                loading="lazy"
                decoding="async"
                onError={() => setFailed((f) => ({ ...f, [i]: true }))}
              />
            </div>
          ) : null,
        )}
        {incoming !== null && (
          <span className="expertise-tiles" ref={tilesRef} aria-hidden="true">
            {TILES.map(({ col, row }, i) => (
              <span key={i} style={{ left: `${(col * 100) / 6}%`, top: `${row * 25}%` }}>
                <img src={entries[incoming].src} alt="" style={{ left: `${-col * 100}%`, top: `${-row * 100}%` }} />
              </span>
            ))}
          </span>
        )}
        <ImageMask />
        {display.tag && (
          <span className="project-card__tags">
            <Tag>{display.tag}</Tag>
          </span>
        )}
        {isRealLink(display.href) && <ImageAction />}
      </figure>
      <p className="project-card__caption" data-reveal="">
        <span>{display.title || ' '}</span>
        {display.title && <ArrowUpRight size={15} />}
      </p>
    </CardWrapper>
  );
}
