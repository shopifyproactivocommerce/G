# Gaurav Shukla — Portfolio

React 18 + Vite + GSAP (ScrollTrigger) + Lenis + Three.js (lazy-loaded). JavaScript only.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build + static prerender of every page → dist/
npm run preview   # serve dist/ locally
npm run images    # re-optimise images from src/assets/raw → public/assets/images
```

`dist/` is plain static files (each route has its own `index.html`), so it can be
deployed to any static host (Netlify, Vercel, Cloudflare Pages, S3…) with no rewrite rules.

---

## Editing content: quick guide

### 1. Testimonial cover images and videos

Put the files in **`public/assets/testimonials/`**, using this naming:

| File                  | What it is                  | Format                                      |
| --------------------- | --------------------------- | ------------------------------------------- |
| `client-1-cover.webp` | cover / thumbnail image     | WebP, portrait 4:5, ideally **1040 × 1300** |
| `client-1-video.mp4`  | the video testimonial       | MP4 (H.264), 1080p or lower, ideally < 20 MB |
| `client-2-cover.webp` | …                           |                                             |
| `client-2-video.mp4`  | …                           |                                             |

Up to `client-6-…`. To replace a cover, overwrite the file with the same name, and
no code changes are needed. The cover is cropped automatically (portrait on the
Reviews page, landscape in the homepage carousel), so keep faces in the upper-middle.

**Placeholder covers that must be replaced:** `client-2-cover.webp` … `client-6-cover.webp`
(dark branded placeholders). `client-1-cover.webp` is the real Allison Guimard photo from Figma.

### 2. Testimonial names, brands, quotes and video paths

Edit **`src/config/testimonials.js`**. Each entry:

```js
{
  id: 'client-2',
  name: 'Jane Doe',
  brand: 'Founder, Brand Co.',
  quote: 'The short pull quote, no quote marks needed.',
  cover: '/assets/testimonials/client-2-cover.webp',
  coverAlt: 'Jane Doe, founder of Brand Co.',
  video: '/assets/testimonials/client-2-video.mp4', // self-hosted MP4
  embed: '',        // OR a YouTube/Vimeo *embed* URL instead of `video`
  featured: true,   // also show in the homepage "In their words." carousel
}
```

- With `video` (or `embed`) empty, the play button shows **"Video coming soon"** and does nothing.
- Entries 2–6 currently hold the Figma placeholder text (`[Client name]` etc.) and are
  marked `placeholder: true`. Replace the text and delete that flag.
- Homepage carousel = entries with `featured: true` (currently 1–3, matching the Figma "01 / 03").

### 3. Social links and other external links

Edit **`src/config/site.js` → `links`**. Every link still set to `'#'` has not been provided yet:

```js
linkedin, clutch, goodfirms, instagram,
proactivo,      // "Proactivo Commerce" nav item
booking,        // "Book a discovery call now" (e.g. Calendly)
clutchReviews,  // "Read reviews on Clutch" on the Reviews page
```

Legal links (Accessibility, Privacy, Terms, Cookies) are in `legalLinks` in the same file (`'#'` for now).

**Domain:** set `site.url` (e.g. `'https://gauravshukla.com'`, no trailing slash). Until it
is set, the build skips `sitemap.xml`, canonical URLs and `og:url` (and prints a warning),
because they must be absolute URLs.

### 4. Other placeholder / replaceable assets

| Asset | Location | Notes |
| ----- | -------- | ----- |
| Testimonial covers 2–6 | `public/assets/testimonials/` | placeholders, see §1 |
| Testimonial videos (all 6) | `public/assets/testimonials/` | none provided yet |
| Open Graph image | `public/og-image.png` | 1200 × 630, created from your branding; replace freely |
| Favicons | `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192/512.png` | generated from the G logo |
| 3D G fallback renders | `public/assets/gmark/gmark-poster*.webp` | rendered from the real 3D scene |
| Shopify mark | `src/components/Icons.jsx` → `ShopifyMark` | Figma note: swap for the official Shopify brand asset before launch |
| Service & project images | `src/assets/raw/*.png` → `npm run images` | outputs AVIF + WebP sizes to `public/assets/images/` |

### 5. Contact form

Submissions are saved to **Supabase** (free plan) by the Vercel function `api/contact.js`.
The browser only ever talks to `/api/contact`; database keys live in Vercel env vars.

**One-time setup**
1. Create a free project at supabase.com.
2. Supabase → **SQL Editor** → New query → paste `supabase/contact_submissions.sql` → **Run**.
3. Supabase → Project Settings → **Data API**: copy the Project URL.
   Project Settings → **API Keys**: copy the **secret** key (`sb_secret_…`, or the legacy `service_role` key).
4. Vercel → Project → Settings → **Environment Variables** (Production + Preview):
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (optional email: `RESEND_API_KEY`,
   `CONTACT_NOTIFY_EMAIL`, `CONTACT_FROM_EMAIL`). Then **redeploy**.
5. Local dev: copy `.env.example` → `.env`, fill in the same values, `npm run dev`
   (the dev server runs `/api/contact` too).

**Viewing submissions:** Supabase → **Table Editor** → `contact_submissions` (newest first:
sort by `created_at`). Use the `status` column (`new` / `read` / `replied` / `archived`) to track replies.

**Email notifications (optional, free):** create a resend.com account (free plan), make an API
key, set `RESEND_API_KEY` + `CONTACT_NOTIFY_EMAIL`. Without a verified domain Resend only delivers
to your own account email; verify your domain in Resend and set `CONTACT_FROM_EMAIL` to send from it.
Reply-To is set to the visitor, so you can reply directly.

Protection built in: server-side validation (shared rules in `src/lib/contact-schema.js`), a hidden
honeypot field for bots, max 5 messages per visitor per 10 minutes, same-site requests only, and
Row Level Security (the table is not readable or writable through Supabase's public API).

### 6. Page copy

Repeated/structured copy (story chapters, services, process steps, badges, client logos)
is in `src/config/content.js`; per-page SEO titles/descriptions in `src/config/site.js → pages`.

**Temporary content to replace:** `storyIntro` in `src/config/content.js`, the heading,
paragraph and button that rise in after the hero scrolls away ("Before I build, I listen.").
Edit `title`, `titleLine2` (runs with `serif: true` render in Cormorant italic), `body` and
`button: { label, to }` (internal route) or `{ label, href }` (external link).

**Willow Boutique card link:** `links.willowBoutique` in `src/config/site.js`. While it is
`'#'` the card is not a link; once set, it becomes a link and shows the "View" cursor badge.

### Legal page (`/legal`)

Text: `src/config/legal.js` (from the legal PDF, word for word). The PDF's placeholders are filled
from `LEGAL_DETAILS` at the top of that file: last-updated date, hosting provider, form provider, and
the website URL (taken from `site.url` once set). Tabs: `/legal#accessibility`, `#privacy`, `#terms`.

### Cookie consent

`src/components/CookieNotice.jsx` + `src/lib/consent.js`. The choice is stored in one essential cookie,
`gs-cookie-consent` (180 days, or the browser session). Analytics: set `analytics.ga4Id` in
`src/config/site.js`; Google Analytics 4 then loads only for visitors who accept. Footer "Cookies" reopens it.

### Expertise images (homepage "My approach")

`public/assets/expertise/expertise-01.webp` … `expertise-04.webp` (16:9, 1120×630 or larger, WebP).
Mapping tab → image, caption, tag and link: `expertiseShowcase` in `src/config/content.js`.
A missing image falls back to image 01.

### 7. Animation notes

- Hero → story timing (hero exit, background darkening, G growth, chapter windows) lives in
  `STORY` at the top of `src/animations/story.js`, in viewport heights of scroll.
- Image hover (fragment displacement) is `src/three/image-hover.js`, attached per image type:
  Approach card + video thumbnails (no zoom), Services images (constant 1.08 zoom).

---

## Project structure

```
src/
  animations/   reveal.js (scroll/intro/image reveals) · story.js (3D scroll story)
  components/   Header, Footer, PageTransition, Button, RollText, VideoCard, Picture, Icons…
  config/       site.js · testimonials.js · content.js   ← all editable content
  hooks/        useGsap (gsap.context) · usePageReveal · useSeo
  lib/          gsap.js (plugin registration) · scroll.js (Lenis)
  pages/        Home · Services · Reviews · Contact · NotFound
  sections/home Hero · Story · Approach · VideoReviews · Recognition
  three/        gmark-scene.js (3D G, lazy-loaded)
  styles/       base · components · home · pages · responsive
scripts/        prerender.mjs · optimize-images.mjs
```
