import { useEffect, useRef, useState } from 'react';
import { PlayIcon } from './Icons.jsx';
import { ImageMask } from './Picture.jsx';
import { useImageHover } from '../hooks/useImageHover.js';

/**
 * Video testimonial media: cover image + play button. Clicking play swaps the
 * cover for a self-hosted <video> (t.video) or an iframe embed (t.embed).
 * Content comes from src/config/testimonials.js — no structural edits needed.
 *
 * shape: 'portrait' (Reviews page, 4:5) | 'landscape' (home carousel)
 */
/**
 * Video-frame thumbnail (used when a client has no cover image). Loads only
 * near the viewport, muted and paused; `#t=0.1` makes browsers (incl. iOS
 * Safari) decode and show a real frame instead of a black box.
 */
function VideoThumbnail({ src }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src]);
  return (
    <video
      ref={ref}
      className="video-card__cover reveal-image__img"
      src={near ? `${src}#t=0.1` : undefined}
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export default function VideoCard({ testimonial: t, shape = 'portrait', reveal = true, sizes }) {
  const [playing, setPlaying] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const videoRef = useRef(null);
  const figureRef = useRef(null);
  const coverRef = useRef(null);
  const hasVideo = Boolean(t.video || t.embed);
  // Thumbnail: uploaded cover if available, otherwise a frame of this client's own video.
  const showCover = Boolean(t.cover) && !coverFailed;
  const thumbFromVideo = !showCover && Boolean(t.video);

  useEffect(() => setCoverFailed(false), [t.id, t.cover]);
  // A cover that failed before hydration never fires React's onError → check once mounted.
  useEffect(() => {
    const img = coverRef.current;
    if (img && img.complete && img.naturalWidth === 0 && img.getAttribute('src')) setCoverFailed(true);
  }, [t.id, t.cover]);
  // Thumbnail hover: reference fragment effect, no zoom (play button is the affordance).
  useImageHover(figureRef, { zoom: 1, deps: [t.id] });

  // Stop playback if the testimonial changes (carousel).
  useEffect(() => setPlaying(false), [t.id]);
  useEffect(() => {
    if (playing) videoRef.current?.focus();
  }, [playing]);

  const label = hasVideo ? `Play video testimonial from ${t.name}` : `Video testimonial from ${t.name}: coming soon`;

  return (
    <figure ref={figureRef} className={`video-card video-card--${shape}${playing ? ' is-playing' : ''}`} {...(reveal ? { 'data-reveal-image': '' } : {})}>
      {playing && t.video && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video ref={videoRef} className="video-card__media" src={t.video} poster={showCover ? t.cover : undefined} controls autoPlay playsInline preload="metadata" tabIndex={-1} />
      )}
      {playing && !t.video && t.embed && (
        <iframe
          className="video-card__media"
          src={`${t.embed}${t.embed.includes('?') ? '&' : '?'}autoplay=1`}
          title={`Video testimonial from ${t.name}`}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          loading="lazy"
        />
      )}
      {!playing && (
        <>
          {showCover && (
            <img
              ref={coverRef}
              className="video-card__cover reveal-image__img"
              src={t.cover}
              alt={t.coverAlt || ''}
              width="1040"
              height="1300"
              loading="lazy"
              decoding="async"
              sizes={sizes}
              onError={() => setCoverFailed(true)}
            />
          )}
          {thumbFromVideo && <VideoThumbnail key={t.video} src={t.video} />}
          <button
            type="button"
            className="video-card__play"
            aria-label={label}
            aria-disabled={!hasVideo || undefined}
            onClick={() => hasVideo && setPlaying(true)}
          >
            <PlayIcon />
            {!hasVideo && <span className="video-card__soon">Video coming soon</span>}
          </button>
          {reveal && <ImageMask />}
        </>
      )}
    </figure>
  );
}
