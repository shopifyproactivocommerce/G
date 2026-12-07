import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { applyConsent, clearAnalyticsCookies, isAnalyticsLoaded, readConsent, writeConsent } from '../lib/consent.js';
import { TransitionLink } from './PageTransition.jsx';
import Button from './Button.jsx';
import RollText from './RollText.jsx';

/**
 * Cookie notice + preferences panel (reference: aerukart.com cookie notice).
 *
 *  • First visit (no saved choice): the notice opens bottom-right.
 *  • Accept all / Reject all: saves the choice for 180 days.
 *  • Customise: per-category view (analytics on/off) + "this session" or "180 days".
 *  • ✕ / Escape: closes WITHOUT saving or granting consent (asks again next visit).
 *  • Footer "Cookies" button (<CookieSettingsButton/>) reopens the preferences.
 * Storage + analytics gating: src/lib/consent.js
 */

const CookieContext = createContext(null);
export const useCookieNotice = () => useContext(CookieContext);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

/** Footer "Cookies" link: reopens the preferences panel. */
export function CookieSettingsButton({ children = 'Cookies' }) {
  const ctx = useCookieNotice();
  if (!ctx) return null;
  return (
    <button type="button" className="cookie-settings-button" aria-controls="cookie-notice" aria-expanded={ctx.open} onClick={(e) => ctx.show(e.currentTarget)}>
      <RollText>{children}</RollText>
    </button>
  );
}

export function CookieNoticeProvider({ children }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('notice'); // 'notice' | 'preferences'
  const [saved, setSaved] = useState(null);
  const [analyticsOn, setAnalyticsOn] = useState(false);
  const [retention, setRetention] = useState('180-days');
  const [status, setStatus] = useState('');
  const headingRef = useRef(null);
  const returnFocus = useRef(null);

  // Read the saved choice after hydration (the panel is client-only).
  useEffect(() => {
    const c = readConsent();
    setSaved(c);
    setMounted(true);
    if (c) applyConsent(c);
    else setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setStatus('');
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target && document.contains(target)) target.focus({ preventScroll: true });
  }, []);

  /** Opens the panel on the preferences view (footer button). */
  const show = useCallback(
    (trigger) => {
      returnFocus.current = trigger ?? null;
      setView('preferences');
      setAnalyticsOn(saved?.analytics ?? false);
      setRetention(saved?.retention ?? '180-days');
      setStatus('');
      setOpen(true);
      requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    },
    [saved],
  );

  const save = (consent) => {
    const withdrew = isAnalyticsLoaded() && (!consent?.analytics || consent.retention !== saved?.retention);
    if (!consent?.analytics) clearAnalyticsCookies();
    if (!writeConsent(consent)) {
      setStatus('Your browser cannot save this choice. You can close the panel and continue browsing.');
      return;
    }
    setSaved(consent);
    if (consent === null) {
      setView('notice');
      setAnalyticsOn(false);
      setRetention('180-days');
      setStatus('Your saved choice has been cleared. This panel will appear again on your next visit.');
      headingRef.current?.focus({ preventScroll: true });
    } else {
      applyConsent(consent);
      close();
    }
    // Analytics that already ran can't be unloaded: reload so it stops immediately.
    if (withdrew) window.location.reload();
  };

  // Escape closes without saving.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  const value = useMemo(() => ({ open, show }), [open, show]);

  return (
    <CookieContext.Provider value={value}>
      {children}
      {mounted && open && (
        <aside id="cookie-notice" className="cookie-notice" aria-labelledby="cookie-notice-title" data-lenis-prevent="">
          <div className="cookie-notice__heading">
            <h2 id="cookie-notice-title" tabIndex={-1} ref={headingRef}>
              Your <em className="serif">{view === 'notice' ? 'cookies.' : 'preferences.'}</em>
            </h2>
            <button type="button" className="cookie-notice__close" aria-label="Close without saving" onClick={close}>
              <CloseIcon />
            </button>
          </div>

          {view === 'notice' ? (
            <>
              <p>
                With your permission, this website may use analytics to measure visits and page views to improve the site.
                Essential cookies remain active. No advertising cookies.
              </p>
              <div className="cookie-notice__actions">
                <Button variant="ghost" arrow={false} onClick={() => save({ retention: '180-days', analytics: false })}>
                  Reject all
                </Button>
                <Button arrow={false} onClick={() => save({ retention: '180-days', analytics: true })}>
                  Accept all
                </Button>
                <Button
                  variant="ghost"
                  arrow={false}
                  className="cookie-notice__customise"
                  onClick={() => {
                    setView('preferences');
                    setAnalyticsOn(saved?.analytics ?? false);
                    setRetention(saved?.retention ?? '180-days');
                    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
                  }}
                >
                  Customise
                </Button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save({ retention, analytics: analyticsOn });
              }}
            >
              <p>Review the cookies used here and choose how long to remember your preference.</p>
              <dl className="cookie-notice__categories">
                <div>
                  <dt>
                    Remembering your choice <span>Always required</span>
                  </dt>
                  <dd>This cookie saves your preferences so you are not asked again on every page.</dd>
                </div>
                <div>
                  <dt>
                    <label htmlFor="cookie-analytics">Analytics</label>
                    <input
                      id="cookie-analytics"
                      type="checkbox"
                      className="cookie-notice__toggle"
                      checked={analyticsOn}
                      onChange={(e) => setAnalyticsOn(e.target.checked)}
                    />
                  </dt>
                  <dd>Measures visits and page views to understand what interests you. Optional, and only enabled with your permission.</dd>
                </div>
                <div>
                  <dt>
                    Advertising <span>Not used</span>
                  </dt>
                  <dd>This website does not set advertising cookies.</dd>
                </div>
              </dl>
              <fieldset className="cookie-notice__retention">
                <legend>Remember my choice</legend>
                <p>You can reopen this panel using the Cookies button in the footer.</p>
                <div className="cookie-notice__options">
                  <label>
                    <input type="radio" name="cookie-retention" value="session" checked={retention === 'session'} onChange={() => setRetention('session')} />
                    This session
                  </label>
                  <label>
                    <input type="radio" name="cookie-retention" value="180-days" checked={retention === '180-days'} onChange={() => setRetention('180-days')} />
                    180 days
                  </label>
                </div>
              </fieldset>
              <div className="cookie-notice__actions">
                <Button variant="ghost" arrow={false} onClick={() => setView('notice')}>
                  Back
                </Button>
                <Button type="submit" arrow={false}>
                  Save
                </Button>
              </div>
              {saved && (
                <button type="button" className="cookie-notice__reset" onClick={() => save(null)}>
                  Clear saved choice
                </button>
              )}
            </form>
          )}

          <p className="cookie-notice__status" role="status">
            {status}
          </p>
          <div className="cookie-notice__policy">
            <TransitionLink to="/legal#privacy" onClick={close}>
              Privacy policy
            </TransitionLink>
            {view === 'notice' && <span>Choice saved for 180 days</span>}
          </div>
        </aside>
      )}
    </CookieContext.Provider>
  );
}
