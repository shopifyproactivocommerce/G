import { useLocation } from 'react-router-dom';
import { SocialButtons } from './Ui.jsx';

/** Routes that already show their own social buttons, so the rail is hidden there. */
const HIDDEN_ON = ['/contact'];

/**
 * Fixed left-side social rail (reference: aerukart.com `.social-rail`).
 * Rendered once in App, outside the routes, so it stays in place while the
 * page scrolls and across page transitions. Hidden ≤ 800px, where the socials
 * live in the hero row and the mobile menu (as on the reference), and on the
 * routes listed in HIDDEN_ON.
 * Links come from src/config/site.js → socials.
 */
export default function SocialRail() {
  const { pathname } = useLocation();
  if (HIDDEN_ON.includes(pathname.replace(/\/+$/, '') || '/')) return null;

  return (
    <aside className="social-rail" aria-label="Social profiles">
      <SocialButtons />
    </aside>
  );
}
