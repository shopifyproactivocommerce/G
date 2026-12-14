/**
 * Page copy that is reused or structured as data.
 * Text that only appears once lives directly in its section component.
 */
import { links } from './site.js';

/**
 * First chapter after the hero (enters from below as the hero scrolls away,
 * G mark centred underneath). ⚠ TEMPORARY COPY — replace title, body and button.
 *   title / titleLine2: [{ text, serif? }] runs — serif: true = Cormorant italic
 *   button: { label, to }  (internal route)  or  { label, href } (external link)
 */
export const storyIntro = {
  id: 'intro',
  layout: 'stack-below',
  title: [{ text: 'Before I build,' }],
  titleLine2: [{ text: 'I listen.', serif: true }],
  body: 'Every store is different. I start with your brand, your customers and your numbers, then decide what to fix, build or migrate first.',
  button: { label: 'Explore my services', to: '/services' },
};

/** Homepage scroll story (G mark travels between these chapters). */
export const storyChapters = [
  {
    id: 'numbers',
    layout: 'stack-below', // text on top, G centred below
    title: [{ text: 'It starts with' }],
    titleLine2: [{ text: 'your numbers.', serif: true }],
    body: 'Traffic, rankings, speed, conversions. Before I touch anything, I find where your store is quietly losing rankings and sales.',
  },
  {
    id: 'migration',
    layout: 'g-left',
    title: [{ text: 'Migrate to Shopify' }],
    titleLine2: [{ text: 'without ' }, { text: 'losing a thing.', serif: true }],
    body: 'Switching to Shopify? Products, customers, orders, reviews, even subscriptions come across, with redirects that protect your rankings and SEO.',
  },
  {
    id: 'cro',
    layout: 'g-right',
    title: [{ text: 'CRO and Speed' }],
    titleLine2: [{ text: 'Optimization.', serif: true }],
    body: 'Slow store? Leaky funnel? I tune speed, Core Web Vitals, and conversion - turning the traffic you already have into more orders.',
  },
  {
    id: 'build',
    layout: 'g-left',
    title: [{ text: 'Designed' }],
    titleLine2: [{ text: 'and Build.', serif: true }],
    body: 'Every store I build is fast, structured and ready for Google, ChatGPT and every AI that recommends products.',
  },
  {
    id: 'growth',
    layout: 'stack-above', // G centred on top, text below
    title: [{ text: 'Stores into' }],
    titleLine2: [{ text: 'growth engines.', serif: true }],
    body: 'Here’s what that looks like in my work.',
  },
];

export const services = [
  {
    id: 'migration',
    index: '01',
    name: [{ text: 'Store ' }, { text: 'migration', serif: true }],
    label: 'Store migration',
    title: 'Move to Shopify',
    titleSerif: 'without losing a thing.',
    tags: ['Volusion', 'WooCommerce', 'Square', 'Magento'],
    intro:
      'Volusion, WooCommerce, Square, Magento and more. Products, customers, orders, reviews and subscriptions moved cleanly, SEO protected.',
    image: 'service-migration',
    imageAlt: 'Two architectural blocks connected by a glowing blue bridge, representing a store migration',
    included: [
      'Products, variants and collections',
      'Customers and order history',
      'Reviews and subscriptions',
      '301 redirects for every old URL',
      'SEO metadata carried across',
    ],
  },
  {
    id: 'seo',
    index: '02',
    name: [{ text: 'AI SEO & ' }, { text: 'GEO', serif: true }],
    label: 'AI SEO & GEO',
    title: 'Get found on Google',
    titleSerif: 'and in AI answers.',
    tags: ['Technical SEO', 'Schema', 'GEO', 'AEO'],
    intro:
      'Structured data, answer-ready content and earned mentions so ChatGPT, Gemini and Perplexity recommend you.',
    image: 'service-seo',
    imageAlt: 'A chrome sphere emitting soft blue signal waves in a dark room',
    included: [
      'Technical SEO audit and fixes',
      'Schema and structured data',
      'Answer-ready product and collection content',
      'Earned mentions strategy',
      'AI visibility checks across ChatGPT, Gemini and Perplexity',
    ],
  },
  {
    id: 'development',
    index: '03',
    name: [{ text: 'Shopify ' }, { text: 'development', serif: true }],
    label: 'Shopify development',
    title: 'Stores that look like you',
    titleSerif: 'and sell like they mean it.',
    tags: ['Shopify', 'Shopify Plus', 'Figma'],
    intro:
      'Custom Shopify and Shopify Plus stores, redesigns and rebrands that look like your brand and sell like they mean it.',
    image: 'service-development',
    imageAlt: 'A minimal glass storefront lit in blue at night',
    included: [
      'Custom Shopify and Shopify Plus builds',
      'Redesigns and rebrands',
      'Theme development and customisation',
      'App integrations',
      'Figma-based UX/UI design',
    ],
  },
  {
    id: 'cro',
    index: '04',
    name: [{ text: 'CRO & Speed ' }, { text: 'optimization', serif: true }],
    label: 'CRO & Speed optimization',
    title: 'Turn the traffic you have',
    titleSerif: 'into more orders.',
    tags: ['Core Web Vitals', 'CRO', 'Mobile UX'],
    intro:
      'Speed, Core Web Vitals and conversion fixes that turn the traffic you already have into more orders.',
    image: 'service-cro',
    imageAlt: 'A chrome sphere racing along a beam of blue light',
    included: [
      'Core Web Vitals and page speed',
      'Product page and checkout UX',
      'Mobile shopping experience',
      'App and script clean-up',
      'Conversion audit with a prioritised fix list',
    ],
  },
];

/**
 * Homepage "My approach": the image shown for each expertise tab (hover on
 * desktop, tap on touch screens). Keys are the service ids above.
 *
 * Images live in public/assets/expertise/ as expertise-01.webp … expertise-04.webp
 * (16:9, ideally 1120×630 or larger, WebP). If a file is missing, that tab
 * keeps showing image 01, so nothing ever breaks.
 *
 *   src    image path       alt    description for screen readers
 *   title  caption under the image (project name)   tag    label top-right
 *   href   optional link for the card ('' = not a link)
 */
export const expertiseShowcase = {
  migration: {
    src: '/assets/expertise/expertise-01.webp',
    alt: "Willow Boutique model wearing a cowboy hat and a 'Darlin' graphic tee",
    title: 'Willow Boutique',
    tag: 'Shopify Plus',
    href: links.willowBoutique,
  },
  seo: {
    src: '/assets/expertise/expertise-02.webp',
    alt: 'Shop Ivory - AI SEO & GEO',
    title: 'Shop Ivory Buck',
    tag: 'Basic',
    href: links.shopivorybuck,
  },
  development: {
    src: '/assets/expertise/expertise-03.webp',
    alt: 'Gemmies - Shopify development',
    title: 'Gemmies',
    tag: 'Basic',
    href: links.gemmies,
  },
  cro: {
    src: '/assets/expertise/expertise-04.webp',
    alt: 'kITCHEN SUPPLY - CRO & Speed',
    title: 'Kitchen Supply',
    tag: 'Basic',
    href: links.kitchensupply,
  },
};

export const processSteps = [
  { index: '01', title: 'Discovery call', body: 'We talk about your store, your goals and what’s getting in the way.' },
  { index: '02', title: 'Audit', body: 'Traffic, rankings, speed, conversions. I find where your store is quietly losing rankings and sales.' },
  { index: '03', title: 'Scope and plan', body: 'You get a clear plan: what to fix first, what to build, and why, before any work begins.' },
  { index: '04', title: 'Build, launch, support', body: 'We migrate, build or optimise, launch carefully, and keep maintaining the store after go-live.' },
];

export const clientLogos = [
  { name: 'Pup & Pearl', file: 'logo-pupandpearl-198', width: 99, height: 63 },
  { name: 'Lavish Locks', file: 'logo-lavish-236', width: 118, height: 37 },
  { name: 'Plein De Vie Jewelry', file: 'logo-pleindevie-206', width: 103, height: 51 },
  { name: 'Willow Clothing Co.', file: 'logo-willow-524', width: 262, height: 18 },
  { name: 'Frogshop', file: 'logo-frogshop-247', width: 123, height: 25 },
  { name: 'Ivory Buck Boutique', file: 'logo-ivorybuck-138', width: 69, height: 69 },
];

export const badges = [
  { mark: 'shopify', title: 'Shopify', sub: 'Official Partner' },
  { mark: '3.5k', title: '3,500+ stores', sub: 'Built and scaled' },
  { mark: 'F', title: 'Forbes 30 Under 30', sub: '& Inc. 5000 brands' },
  { mark: '★', title: 'Clutch & GoodFirms', sub: '5 Star rated Client reviewed' },
  { mark: '1st', title: 'WWF India', sub: 'National debate winner, 2021' },
];

export const interestOptions = [
  'Store migration',
  'AI SEO & GEO',
  'Shopify development',
  'CRO & Speed optimization',
  'Not sure yet',
];

/** Contact page · Figma "02 · Meet G". Portrait: src/assets/raw/meet-g-portrait.png → npm run images. */
export const meetG = {
  label: 'Meet G',
  title: 'It started with a simple question:',
  titleSerif: 'why do good brands lose sales to bad stores?',
  story:
    'I’m Gaurav, though almost everyone calls me G. After a Master’s in Computer Applications, I founded Proactivo Commerce in 2022 to answer that question for real businesses. Since then, my team has built and scaled 3,500+ Shopify stores and grown the company past US$10M in revenue. I also founded Wooshup.ai, which helps brands get recommended by AI assistants.',
  portrait: { name: 'meet-g-portrait', alt: 'Black-and-white portrait of Gaurav Shukla', caption: 'Gaurav Shukla' },
  facts: [
    { key: 'Founder & CEO', value: 'Proactivo Commerce, since 2022' },
    { key: 'Also building', value: 'Wooshup.ai' },
    { key: 'Off the clock', value: 'Treks, new languages, and the odd debate (WWF India national winner, 2021)' },
  ],
};
