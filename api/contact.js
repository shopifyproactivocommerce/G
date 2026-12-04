/**
 * POST /api/contact: Vercel serverless function (Node.js runtime).
 *
 * Validates a Contact form submission and stores it in Supabase.
 * Secrets stay on the server: they are read from Vercel environment variables
 * and are never sent to the browser (no VITE_ prefix).
 *
 *   SUPABASE_URL                 https://<project-ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY    secret key (Supabase → Project Settings → API Keys)
 *   RESEND_API_KEY               optional, email notifications (resend.com free plan)
 *   CONTACT_NOTIFY_EMAIL         optional, where notifications are sent
 *   CONTACT_FROM_EMAIL           optional, sender (default: onboarding@resend.dev)
 *
 * Table + security policy: supabase/contact_submissions.sql
 */
import { createHash } from 'node:crypto';
import { normalizeContact, validateContact } from '../src/lib/contact-schema.js';

const TABLE = 'contact_submissions';
const MAX_BODY_BYTES = 20_000;
const RATE_LIMIT = { max: 5, windowMinutes: 10 }; // per visitor (hashed IP)

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const fail = (status, error, extra = {}) => json(status, { ok: false, error, ...extra });

function supabaseHeaders(key) {
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys use apikey only.
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  return headers;
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || '').trim();
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function countRecent(base, key, ipHash) {
  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000).toISOString();
  const url = `${base}/rest/v1/${TABLE}?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`;
  const res = await fetch(url, { headers: { ...supabaseHeaders(key), Prefer: 'count=exact', Range: '0-0' } });
  if (!res.ok) return 0; // never block a real visitor because the check itself failed
  const total = Number((res.headers.get('content-range') || '').split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

async function notifyByEmail(row) {
  const { RESEND_API_KEY, CONTACT_NOTIFY_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_NOTIFY_EMAIL) return;
  const name = `${row.first_name} ${row.last_name}`;
  const lines = [
    ['Name', name],
    ['Email', row.email],
    ['Store / company', row.company || '-'],
    ['Area of interest', row.interest],
    ['Message', row.message],
  ];
  const html = `<h2>New contact form submission</h2><table cellpadding="6">${lines
    .map(([k, v]) => `<tr><td valign="top"><strong>${k}</strong></td><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
    .join('')}</table>`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL || 'Website contact form <onboarding@resend.dev>',
        to: CONTACT_NOTIFY_EMAIL.split(',').map((s) => s.trim()),
        reply_to: row.email,
        subject: `New enquiry from ${name} (${row.interest})`,
        html,
        text: lines.map(([k, v]) => `${k}: ${v}`).join('\n'),
      }),
    });
    if (!res.ok) console.error('[contact] email notification failed', res.status, await res.text());
  } catch (err) {
    console.error('[contact] email notification failed', err.message);
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('[contact] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set');
    return fail(500, 'The contact form is temporarily unavailable. Please try again later.');
  }

  // Same-site only: a form on another website cannot post here.
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return fail(403, 'Request not allowed.');

  if (!(request.headers.get('content-type') || '').includes('application/json')) return fail(415, 'Unsupported request.');
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return fail(413, 'Your message is too long.');
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, 'Invalid request.');
  }

  // Honeypot: real visitors never see or fill the "website" field. Bots get a silent success.
  if (typeof body.website === 'string' && body.website.trim()) return json(200, { ok: true });

  const errors = validateContact(body);
  if (Object.keys(errors).length) return fail(422, 'Please check the highlighted fields.', { fields: errors });
  const v = normalizeContact(body);

  const base = SUPABASE_URL.replace(/\/+$/, '');
  const ip = clientIp(request);
  const ipHash = ip ? createHash('sha256').update(`${ip}:${SUPABASE_URL}`).digest('hex').slice(0, 32) : null;

  if (ipHash && (await countRecent(base, SUPABASE_SERVICE_ROLE_KEY, ipHash)) >= RATE_LIMIT.max) {
    return fail(429, 'You have sent several messages in a short time. Please wait a few minutes and try again.');
  }

  const row = {
    first_name: v.firstName,
    last_name: v.lastName,
    company: v.company || null,
    email: v.email,
    interest: v.interest,
    message: v.message,
    consent: v.consent,
    ip_hash: ipHash,
    user_agent: (request.headers.get('user-agent') || '').slice(0, 300) || null,
    page_url: typeof body.pageUrl === 'string' ? body.pageUrl.slice(0, 300) : null,
  };

  let res;
  try {
    res = await fetch(`${base}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: { ...supabaseHeaders(SUPABASE_SERVICE_ROLE_KEY), Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
  } catch (err) {
    console.error('[contact] database request failed', err.message);
    return fail(502, 'We could not send your message right now. Please try again in a moment.');
  }
  if (!res.ok) {
    console.error('[contact] database insert failed', res.status, await res.text());
    return fail(502, 'We could not send your message right now. Please try again in a moment.');
  }

  await notifyByEmail(row); // optional; never fails the submission
  return json(201, { ok: true });
}
