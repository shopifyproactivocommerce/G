/**
 * Cookie consent storage + consent-gated analytics.
 * (Behaviour modelled on the reference site's cookie notice.)
 *
 * The visitor's choice is stored in ONE essential first-party cookie:
 *   gs-cookie-consent = v1-<session|180-days>-<on|off>
 *     • 180-days → Max-Age 180 days    • session → deleted when the browser session ends
 *     • on/off   → analytics allowed or not
 * It holds no personal data. Optional cookies (analytics) are only ever set
 * AFTER the visitor accepts them.
 */
import { analytics } from '../config/site.js';

const NAME = 'gs-cookie-consent';
const MAX_AGE_180_DAYS = 60 * 60 * 24 * 180; // 15,552,000 s

/** @returns {{ retention: 'session'|'180-days', analytics: boolean } | null} */
export function readConsent() {
  if (typeof document === 'undefined') return null;
  try {
    const raw = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${NAME}=`))
      ?.slice(NAME.length + 1);
    const m = raw?.match(/^v1-(session|180-days)-(on|off)$/);
    return m ? { retention: m[1], analytics: m[2] === 'on' } : null;
  } catch {
    return null;
  }
}

/** Saves (or with null, clears) the choice. Returns false if the browser refused to store it. */
export function writeConsent(consent) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const value = consent ? `v1-${consent.retention}-${consent.analytics ? 'on' : 'off'}` : '';
  const age = consent === null ? '; Max-Age=0' : consent.retention === '180-days' ? `; Max-Age=${MAX_AGE_180_DAYS}` : '';
  document.cookie = `${NAME}=${value}${age}; Path=/; SameSite=Lax${secure}`;
  return JSON.stringify(readConsent()) === JSON.stringify(consent);
}

/** Removes Google Analytics cookies (_ga, _ga_XXXX, _gid) on every domain level. */
export function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  for (const part of document.cookie.split(';')) {
    const name = part.trim().split('=')[0];
    if (/^(_ga|_ga_[A-Za-z0-9]+|_gid|_gat.*)$/.test(name)) {
      for (const d of domains) document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ''}; SameSite=Lax`;
    }
  }
}

let analyticsLoaded = false;
export const isAnalyticsLoaded = () => analyticsLoaded;

/**
 * Loads Google Analytics 4 ONLY when the visitor has accepted analytics and a
 * GA4 measurement ID is configured (src/config/site.js → analytics.ga4Id).
 * With no ID configured (default) nothing is ever loaded.
 */
export function applyConsent(consent) {
  if (!consent?.analytics || !analytics.ga4Id || analyticsLoaded) return;
  analyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag('js', new Date());
  window.gtag('config', analytics.ga4Id, {
    anonymize_ip: true,
    cookie_flags: 'SameSite=Lax;Secure',
    cookie_expires: consent.retention === 'session' ? 0 : MAX_AGE_180_DAYS,
    cookie_update: false,
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analytics.ga4Id)}`;
  document.head.appendChild(s);
}
