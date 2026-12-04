import { useRef } from 'react';
import { useImageHover, useProjectCursor } from '../hooks/useImageHover.js';
import { ArrowUpRight } from './Icons.jsx';

/**
 * Responsive <picture> for images processed by `npm run images`
 * (public/assets/images/{name}-{width}.avif|webp).
 */
export function Picture({ name, widths, sizes, alt, width, height, loading = 'lazy', fetchPriority, className, imgClassName, style }) {
  const srcset = (ext) => widths.map((w) => `/assets/images/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `/assets/images/${name}-${widths[widths.length - 1]}.webp`;
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchpriority={fetchPriority}
        className={imgClassName}
        style={style}
      />
    </picture>
  );
}

/** 6×4 tile overlay used by the image reveal (hidden without JS / reduced motion). */
export function ImageMask() {
  return (
    <span className="image-mask" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  );
}

/** "View" cursor badge shown over linked images (reference .image-action). */
export function ImageAction({ label = 'View' }) {
  return (
    <span className="image-action" aria-hidden="true">
      <span className="image-action-arrow">
        <ArrowUpRight size={17} />
      </span>
      <span className="image-action-label">
        <span>{label}</span>
      </span>
    </span>
  );
}

/**
 * Image with the reference's tile-mask reveal on scroll.
 *   hover: { zoom }  → reference fragment hover (zoom 1 = project preview, 1.08 = section media)
 *   cursor: true     → "View" cursor badge (only for images inside a link)
 */
export function RevealImage({ className = '', children, hover, cursor = false, ...pictureProps }) {
  const ref = useRef(null);
  useImageHover(hover ? ref : { current: null }, { zoom: hover?.zoom ?? 1 });
  useProjectCursor(ref, cursor);
  const zoomed = hover?.zoom && hover.zoom !== 1;
  return (
    <figure
      ref={ref}
      className={`reveal-image${zoomed ? ' reveal-image--zoom' : ''}${cursor ? ' has-cursor' : ''} ${className}`}
      style={zoomed ? { '--image-zoom': hover.zoom } : undefined}
      data-reveal-image=""
    >
      <Picture {...pictureProps} imgClassName="reveal-image__img" />
      <ImageMask />
      {children}
      {cursor && <ImageAction />}
    </figure>
  );
}
