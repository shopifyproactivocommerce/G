import { SocialButtons } from './Ui.jsx';

/**
 * Fixed left-side social rail (reference: aerukart.com `.social-rail`).
 * Rendered once in App, outside the routes, so it stays in place while the
 * page scrolls and across page transitions. Hidden ≤ 800px, where the socials
 * live in the hero row and the mobile menu (as on the reference).
 * Links come from src/config/site.js → socials.
 */
export default function SocialRail() {
  return (
    <aside className="social-rail" aria-label="Social profiles">
      <SocialButtons />
    </aside>
  );
}
