/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — edit links and global details here.
 * ─────────────────────────────────────────────────────────────
 *
 *  Any link still set to '#' has not been provided yet.
 *  Replace '#' with the full URL (including https://) when ready.
 */

export const site = {
  name: 'Gaurav Shukla',
  shortName: 'G',
  /**
   * Production domain WITHOUT trailing slash, e.g. 'https://gauravshukla.com'.
   * Used for canonical URLs, Open Graph URLs and sitemap.xml.
   * Leave empty until the domain is known — those tags are then omitted.
   */
  url: 'https://www.thegauravshukla.com',
  title: 'Gaurav Shukla | Shopify Expert & SEO Specialist',
  description:
    'Gaurav Shukla, Founder & CEO of Proactivo Commerce. Shopify expert and SEO specialist who has built and scaled 3,500+ Shopify stores: migrations, builds, AI SEO & GEO, CRO and speed.',
  ogImage: '/og-image.png',
  locale: 'en_US',
  copyright: `© ${2027} Gaurav Shukla | Proactivo Commerce`,
};

/** External links. '#' = not provided yet. */
export const links = {
  linkedin: 'https://www.linkedin.com/in/gaurav-proactivocommerce',
  clutch: 'https://clutch.co/profile/proactivo-commerce',
  goodfirms: 'https://www.goodfirms.co/company/proactivo-commerce',
  shopify:'https://www.shopify.com/partners/directory/partner/proactivocommerce',
  instagram: 'https://www.instagram.com/proactivocommerce',
  /** "Proactivo Commerce" item in the main navigation. */
  proactivo: 'https://proactivocommerce.com/',
  /** "Book a discovery call now" button in the hero (e.g. a Calendly link). */
  booking: 'https://calendly.com/proactivocommerce/discovery-call-shopify-partners',
  /** "Read reviews on Clutch" button on the Reviews page. */
  clutchReviews: '#',
  /** Willow Boutique project card (homepage "My approach"). Once set, the card
   *  becomes a link and shows the "View" cursor on hover. */
  willowBoutique: 'https://willowboutique.com/',
  shopivorybuck:'https://shopivorybuck.com/',
  gemmies:'https://shopgemmies.com/',
  kitchensupply:'https://kitchensupply.com/',

};

/** Social icons (hero rail, contact page) and footer links, in display order. */
export const socials = [
  { id: 'linkedin', label: 'LinkedIn', href: links.linkedin },
  { id: 'clutch', label: 'Clutch', href: links.clutch },
  { id: 'goodfirms', label: 'GoodFirms', href: links.goodfirms },
  { id: 'instagram', label: 'Instagram', href: links.instagram },
];

/** Footer legal links — separate pages not built yet. */
/** Footer legal links. `to` = page on this site; `cookies: true` opens the cookie preferences panel. */
export const legalLinks = [
  { label: 'Accessibility Statement', to: '/legal#accessibility' },
  { label: 'Privacy Policy', to: '/legal#privacy' },
  { label: 'Terms & Conditions', to: '/legal#terms' },
  { label: 'Cookies', cookies: true },
];

/**
 * Optional analytics. Leave ga4Id empty to use no analytics at all (default).
 * When set (e.g. 'G-XXXXXXXXXX'), Google Analytics 4 loads ONLY for visitors
 * who accept analytics in the cookie notice (src/components/CookieNotice.jsx).
 */
export const analytics = {
  ga4Id: '',
};

/** Main navigation (header pill + mobile menu). `to` = internal route, `href` = external. */
export const navigation = [
  { label: 'Proactivo Commerce', href: links.proactivo },
  { label: 'Services', to: '/services' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Contact G', to: '/contact' },
];

/** Per-route SEO. Paths must match the routes in src/App.jsx. */
export const pages = {
  '/': {
    title: site.title,
    description: site.description,
  },
  '/services': {
    title: 'Services | Gaurav Shukla: Shopify Migration, AI SEO, Development & CRO',
    description:
      'Store migration, AI SEO & GEO, Shopify development and CRO & speed optimization. Every project starts with an audit, not assumptions.',
  },
  '/reviews': {
    title: 'Video Reviews | Gaurav Shukla',
    description:
      'Founders and teams who have worked with Gaurav Shukla and Proactivo Commerce, on camera, talking about their stores in their own words.',
  },
  '/contact': {
    title: 'Contact | Gaurav Shukla',
    description:
      'Tell me about your store, what you need and your timeline. Let’s grow your store together.',
  },
  '/legal': {
    title: 'Legal: Accessibility, Privacy & Terms | Gaurav Shukla',
    description:
      'Accessibility statement, privacy policy and terms & conditions for the portfolio website of Gaurav Shukla, Shopify expert and founder of Proactivo Commerce.',
  },
};
