import { socials } from '../config/site.js';
import { SocialIcon } from './Icons.jsx';

export function SectionLabel({ children, as: Tag = 'p', className = '', ...rest }) {
  return (
    <Tag className={`section-label ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Renders [{ text, serif }] runs → DM Sans with Cormorant italic accents. */
export function Runs({ runs }) {
  return runs.map((r, i) =>
    r.serif ? (
      <em className="serif" key={i}>
        {r.text}
      </em>
    ) : (
      <span key={i}>{r.text}</span>
    ),
  );
}

/** Masked heading line for the intro "slide up" animation. */
export function Line({ children, className = '' }) {
  return (
    <span className={`line-mask ${className}`}>
      <span className="line" data-hero-line="">
        {children}
      </span>
    </span>
  );
}

const isExternal = (href) => /^https?:\/\//.test(href);

/** Square social icon buttons (hero rail, contact page, recognition strip). */
export function SocialButtons({ items = socials, size = 'md', className = '', ...rest }) {
  return (
    <ul className={`social-buttons social-buttons--${size} ${className}`} {...rest}>
      {items.map((s) => (
        <li key={s.id}>
          <a
            className="icon-button"
            href={s.href}
            aria-label={s.label}
            {...(isExternal(s.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <SocialIcon id={s.id} size={size === 'sm' ? 18 : 20} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** 12-column background grid lines (Figma "Background/Grid Lines"). */
export function GridLines() {
  return (
    <div className="grid-lines" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export function Tag({ children }) {
  return <span className="tag">{children}</span>;
}
