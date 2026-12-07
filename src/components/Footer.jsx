import { legalLinks, site, socials } from '../config/site.js';
import { ArrowCta, ArrowUpRight } from './Icons.jsx';
import { TransitionLink } from './PageTransition.jsx';
import RollText from './RollText.jsx';
import { CookieSettingsButton } from './CookieNotice.jsx';

const isExternal = (href) => /^https?:\/\//.test(href);

/**
 * Closing CTA + footer (Figma "11 · Contact + Footer").
 * Heading copy changes per page; everything else is shared.
 */
export default function Footer({
  title = 'Let’s get the',
  titleSerif = 'ball rolling.',
  body = 'Migrating, building, or just tired of being invisible on Google and ChatGPT? Tell me about your store, and I’ll tell you honestly what I’d fix first.',
  ctaTo = '/contact',
}) {
  return (
    <footer className="site-footer">
      <div className="site-footer__head">
        <h2 className="site-footer__title" data-reveal="">
          <span>{title}</span>
          <em className="serif">{titleSerif}</em>
        </h2>
        <TransitionLink to={ctaTo} className="arrow-cta" aria-label="Start a project: go to the contact page" data-reveal="">
          <ArrowCta />
        </TransitionLink>
      </div>
      <p className="site-footer__body" data-reveal="">
        {body}
      </p>

      <p className="wordmark" aria-hidden="true" data-reveal="">
        G-nie at your service!
      </p>

      <div className="footer-bar">
        <p className="footer-bar__copy">{site.copyright}</p>
        <ul className="footer-bar__social" aria-label="Social profiles">
          {socials.map((s) => (
            <li key={s.id}>
              <a href={s.href} {...(isExternal(s.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                <RollText>{s.label}</RollText>
                <ArrowUpRight size={10} stroke={1.17} />
              </a>
            </li>
          ))}
        </ul>
        <ul className="footer-bar__legal" aria-label="Legal">
          {legalLinks.map((l) => (
            <li key={l.label}>
              {l.cookies ? (
                <CookieSettingsButton>{l.label}</CookieSettingsButton>
              ) : (
                <TransitionLink to={l.to}>
                  <RollText>{l.label}</RollText>
                </TransitionLink>
              )}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
