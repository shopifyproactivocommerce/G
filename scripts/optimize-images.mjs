/**
 * Image optimisation pipeline.
 *
 * Converts the raw Figma exports in `src/assets/raw/` into responsive
 * AVIF + WebP files in `public/assets/images/`.
 *
 * Run:  npm run images
 *
 * Testimonial covers are NOT processed here — drop ready-made .webp files
 * straight into `public/assets/testimonials/` (see README.md).
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const RAW = 'src/assets/raw';
const OUT = 'public/assets/images';

/**
 * name    → output base name
 * crop    → optional fractional crop { top, height, left, width } (matches the Figma framing)
 * widths  → responsive widths to generate
 */
const jobs = [
  // Approach card — Figma frames the image at 560×315 (16:9) with a top offset.
  { src: 'willow-boutique', name: 'willow-boutique', crop: { top: 0.1814, height: 0.375 }, widths: [560, 1120] },
  { src: 'service-migration', name: 'service-migration', widths: [640, 1120, 1600] },
  { src: 'service-seo', name: 'service-seo', widths: [640, 1120, 1600] },
  { src: 'service-development', name: 'service-development', widths: [640, 1120, 1600] },
  { src: 'service-cro', name: 'service-cro', widths: [640, 1120, 1600] },
  { src: 'logo-lavish', name: 'logo-lavish', widths: [236] },
  { src: 'logo-pleindevie', name: 'logo-pleindevie', widths: [206] },
  { src: 'logo-ivorybuck', name: 'logo-ivorybuck', widths: [138] },
  { src: 'logo-pupandpearl', ext: 'svg', name: 'logo-pupandpearl', widths: [198] },
  { src: 'logo-willow', ext: 'svg', name: 'logo-willow', widths: [524] },
  { src: 'logo-frogshop', ext: 'svg', name: 'logo-frogshop', widths: [247] },
  // Contact · Meet G portrait. Figma fills a 400×500 (4:5) frame, centred, so the sides are cropped.
  { src: 'meet-g-portrait', name: 'meet-g-portrait', crop: { left: 0.1227, width: 0.7546 }, widths: [400, 613] },
];

// Optional: process only the named jobs, e.g. `npm run images -- meet-g-portrait`.
const only = process.argv.slice(2);

await mkdir(OUT, { recursive: true });

for (const job of jobs.filter((j) => !only.length || only.includes(j.name))) {
  const input = path.join(RAW, `${job.src}.${job.ext || 'png'}`);
  const opts = job.ext === 'svg' ? { density: 600 } : {};
  const meta = await sharp(input, opts).metadata();
  let base = sharp(input, opts);
  if (job.crop) {
    const { top = 0, height = 1, left = 0, width = 1 } = job.crop;
    base = base.extract({
      left: Math.round(meta.width * left),
      top: Math.round(meta.height * top),
      width: Math.round(meta.width * width),
      height: Math.round(meta.height * height),
    });
  }
  const buf = await base.toBuffer();
  for (const w of job.widths) {
    const resized = sharp(buf).resize({ width: w, withoutEnlargement: true });
    await resized.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(OUT, `${job.name}-${w}.webp`));
    await resized.clone().avif({ quality: 52, effort: 6 }).toFile(path.join(OUT, `${job.name}-${w}.avif`));
  }
  console.log('✓', job.name);
}
