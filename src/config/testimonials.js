/**
 * ─────────────────────────────────────────────────────────────
 *  VIDEO TESTIMONIALS — edit client details, covers and videos here.
 * ─────────────────────────────────────────────────────────────
 *
 *  Files live in:  public/assets/testimonials/
 *
 *    client-1-cover.webp   ← cover image (portrait 4:5, ideally 1040×1300, WebP)
 *    client-1-video.mp4    ← video (MP4 / H.264, 1080p or lower, ideally < 20 MB)
 *    client-2-cover.webp
 *    client-2-video.mp4
 *    …
 *
 *  Fields
 *    name       Client name
 *    brand      Role and/or brand shown under the name, e.g. 'Founder, Gemmies'
 *    quote      Short pull quote (no quote marks needed, they are added automatically)
 *    cover      Path to the cover image (inside /public, so it starts with /assets/…).
 *               Optional: leave '' (or if the file is missing) and the card uses a
 *               frame of this client's own video as the thumbnail automatically.
 *    coverAlt   Short description of the cover image for screen readers
 *    video      Path to a self-hosted MP4 (e.g. '/assets/testimonials/client-1-video.mp4'),
 *               OR leave '' and use `embed` instead. When both are empty the play
 *               button shows "Video coming soon" and does nothing.
 *    embed      Optional YouTube/Vimeo EMBED url
 *               (e.g. 'https://www.youtube-nocookie.com/embed/VIDEO_ID').
 *    featured   true = also show in the homepage "In their words." carousel.
 *    placeholder  true = this card still uses temporary content. Delete the flag
 *               once real content is in. (Only used as a reminder; it changes nothing visually.)
 *
 *  Currently 3 clients. To add one, copy an object, change the number and add the files.
 *  To remove one, delete its object.
 */

const DIR = '/assets/testimonials';

export const testimonials = [
  {
    id: 'client-1',
    name: 'Arielle',
    brand: 'Naturasil',
    quote: 'Excellent Communication & Work',
    cover: `${DIR}/client-1-cover.webp`,
    coverAlt: 'Arielle, founder of Naturasil',
    video: `${DIR}/client-1-video.mp4`,
    embed: '',
    featured: true,
  },
  {
    id: 'client-2',
    name: 'Mark',
    brand: 'MyHomeforLife',
    quote: 'Volusion → Shopify. After 20 Years.',
    cover: `${DIR}/client-2-cover.webp`,
    coverAlt: '',
    video: `${DIR}/client-2-video.mp4`,
    embed: '',
    featured: true,
    placeholder: true,
  },
  {
    id: 'client-3',
    name: 'Larry',
    brand: 'Comlink Teck',
    quote: 'They Understood Where I Wanted to Go',
    cover: `${DIR}/client-3-cover.webp`,
    coverAlt: '',
    video: `${DIR}/client-3-video.mp4`,
    embed: '',
    featured: true,
    placeholder: true,
  },
  {
    id: 'client-4',
    name: 'Kenyatta',
    brand: 'Life Little Beauties',
    quote: 'No idea how much this meant. I saw the authenticity and transparency.',
    cover: `${DIR}/client-4-cover.webp`,
    coverAlt: '',
    video: `${DIR}/client-4-video.mp4`,
    embed: '',
    featured: true,
    placeholder: true,
  },
];

export const featuredTestimonials = testimonials.filter((t) => t.featured);
