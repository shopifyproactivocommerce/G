/**
 * ─────────────────────────────────────────────────────────────
 *  LEGAL PAGES: content from "Website_Legal_Pages_Gaurav_Shukla.pdf"
 * ─────────────────────────────────────────────────────────────
 *  Text is reproduced exactly. Only the PDF's placeholders are filled in,
 *  from LEGAL_DETAILS below. Edit those values, not the text.
 *
 *  Inline formatting: **bold**. Email addresses become mailto links.
 *  Blocks: { p: '…' } paragraph · { ul: ['…', '…'] } bullet list
 */
import { site } from './site.js';

export const LEGAL_DETAILS = {
  /** "Last updated" date shown on every legal page. */
  lastUpdated: '7 December 2026',
  /** Privacy Policy → "Who sees it". */
  hostingProvider: 'Vercel',
  formProvider: 'Supabase',
  /** Terms → "Welcome to [website URL]". Uses the domain from site.url when set. */
  websiteUrl: site.url ? site.url.replace(/^https?:\/\//, '') : 'this website',
  email: 'gaurav.shukla@proactivocommerce.com',
};

const D = LEGAL_DETAILS;

export const legalDocs = [
  {
    id: 'accessibility',
    tab: 'Accessibility Statement',
    title: ['Accessibility', 'statement.'],
    intro: [
      {
        p: 'I want everyone to be able to read, navigate and use this website, including people who use screen readers, keyboard navigation, magnification or other assistive technology. Good stores are built for every customer, and the same goes for this site.',
      },
    ],
    sections: [
      {
        title: 'Our standard',
        blocks: [
          {
            p: 'This website aims to meet the **Web Content Accessibility Guidelines (WCAG) 2.2, Level AA**, published by the World Wide Web Consortium (W3C). These guidelines explain how to make web content more accessible for people with visual, hearing, motor, speech and cognitive disabilities.',
          },
        ],
      },
      {
        title: 'What we do',
        blocks: [
          {
            ul: [
              'Use clear headings, readable fonts and strong colour contrast between text and backgrounds.',
              'Make every link, button and form field usable with a keyboard alone, with a visible focus outline.',
              'Add text alternatives to meaningful images and hide purely decorative ones from screen readers.',
              'Label every contact form field clearly and explain errors in plain words.',
              'Respect the "reduce motion" setting on your device, so animations stay calm or switch off.',
              'Provide captions for video testimonials where available.',
              'Keep pages usable when zoomed to 200% and on small screens.',
            ],
          },
        ],
      },
      {
        title: 'Known limitations',
        blocks: [
          {
            p: 'We try our best, but some parts of the site may not yet fully meet every guideline. This can include older video content without captions and interactive or 3D visual elements that are decorative. We review the site regularly and fix issues as we find them.',
          },
        ],
      },
      {
        title: "Tell us if something doesn't work",
        blocks: [
          {
            p: 'If you find any part of this website hard to use, please let us know. Tell us the page, what you were trying to do and the assistive technology you use, if any. We aim to reply within 5 working days and will offer the information in another format if you need it.',
          },
          { p: `Email: ${D.email}` },
        ],
      },
      {
        title: 'Ongoing commitment',
        blocks: [
          {
            p: 'Accessibility is not a one-time task. Every time the site is updated, new pages and features are checked against WCAG 2.2 before they go live.',
          },
        ],
      },
    ],
  },
  {
    id: 'privacy',
    tab: 'Privacy Policy',
    title: ['Privacy', 'policy.'],
    intro: [
      {
        p: 'This is the personal portfolio website of Gaurav Shukla ("G", "I", "me", "we"), based in Bengaluru, India. It exists to show my work and let you get in touch. The short version: **this website does not collect your personal information on its own, and anything you choose to send me stays solely with me.**',
      },
    ],
    sections: [
      {
        title: "What we don't collect",
        blocks: [
          {
            ul: [
              'No accounts, logins or user profiles.',
              'No tracking of your browsing, location or behaviour for advertising.',
              'No selling, renting or trading of your information, ever.',
              'No advertising or social media tracking pixels.',
            ],
          },
        ],
      },
      {
        title: 'What you choose to share',
        blocks: [
          {
            p: 'The only personal information I receive is what you decide to send me, for example through the contact form, by email or by booking a call. This can include:',
          },
          {
            ul: [
              'Your name and email address',
              'Your company or store name',
              'Your phone number, if you choose to share it',
              'Your message and any details about your project',
            ],
          },
          {
            p: 'I use this information only to read and reply to your enquiry, and to continue the conversation if we decide to work together. It is never used for marketing unless you ask to receive updates.',
          },
        ],
      },
      {
        title: 'Who sees it',
        blocks: [
          {
            p: `Your information is kept solely with me. It is not shared with third parties for their own use. To deliver your message, the site relies on a small number of service providers, such as my website host and form or email provider (${D.hostingProvider}, ${D.formProvider}). They process your message only to deliver it to me and are not allowed to use it for anything else.`,
          },
          {
            p: 'If we go on to work together through Proactivo Commerce, my agency, your project details may be shared with the team working on your project, and only for that purpose.',
          },
        ],
      },
      {
        title: 'How long we keep it',
        blocks: [
          {
            p: 'I keep enquiries only as long as needed to respond and follow up, and delete them within 24 months of our last contact, unless we are working together or the law requires otherwise. You can ask me to delete your information sooner at any time.',
          },
        ],
      },
      {
        title: 'How we protect it',
        blocks: [
          {
            p: "The site uses HTTPS encryption, and messages are stored in secured, password-protected accounts. No method of sending information online is completely secure, so please don't send passwords, payment details or other sensitive data through the contact form.",
          },
        ],
      },
      {
        title: 'Your rights',
        blocks: [
          { p: 'You can ask me at any time to:' },
          {
            ul: ['Tell you what information I hold about you', 'Correct anything that is wrong', 'Delete your information', 'Stop contacting you'],
          },
          {
            p: "These rights apply under India's Digital Personal Data Protection Act, 2023, and, for visitors in the UK or EU, the GDPR. Email me and I'll respond within 30 days.",
          },
        ],
      },
      {
        title: 'Children',
        blocks: [
          {
            p: "This website is meant for business owners and professionals. It is not directed at anyone under 18, and I don't knowingly collect information from children.",
          },
        ],
      },
      {
        title: 'Links to other websites',
        blocks: [
          {
            p: 'This site links to other websites, such as LinkedIn, Clutch, GoodFirms and Instagram. Their privacy practices are their own, so please read their policies when you visit them.',
          },
        ],
      },
      {
        title: 'Changes to this policy',
        blocks: [{ p: 'If this policy changes, the updated version will be posted on this page with a new "Last updated" date.' }],
      },
      {
        title: 'Contact',
        blocks: [{ p: `Questions about your privacy? Email ${D.email}.` }],
      },
    ],
  },
  {
    id: 'terms',
    tab: 'Terms & Conditions',
    title: ['Terms &', 'conditions.'],
    intro: [
      {
        p: `Welcome to ${D.websiteUrl}, the personal portfolio of Gaurav Shukla (G). By using this website, you agree to these terms. If you don't agree, please don't use the site.`,
      },
    ],
    sections: [
      {
        title: 'What this website is',
        blocks: [
          {
            p: 'This is a personal portfolio. It shares my work, experience and thoughts on Shopify, e-commerce, SEO and AI search. It does not sell products or services directly. Any paid work is agreed separately, in writing, through Proactivo Commerce, and those terms apply to that work.',
          },
        ],
      },
      {
        title: 'Using this website',
        blocks: [
          { p: "You're welcome to browse, read and share links to this website. Please don't:" },
          {
            ul: [
              'Copy, republish or sell its content, design or code without permission',
              'Use it for anything unlawful or misleading',
              'Try to disrupt, hack or overload the site',
              'Use automated tools to scrape its content',
              'Send spam or harmful material through the contact form',
            ],
          },
        ],
      },
      {
        title: 'Content and ownership',
        blocks: [
          {
            p: 'All text, design, graphics, the 3D G mark and other original content on this website belong to Gaurav Shukla unless stated otherwise. Client names, logos, screenshots and testimonials belong to their respective owners and are shown with permission, as examples of past work. Shopify and other product names are trademarks of their owners, and their use here does not imply endorsement.',
          },
          { p: 'You may quote short extracts with clear credit and a link back to this site.' },
        ],
      },
      {
        title: 'Information on this website',
        blocks: [
          {
            p: 'The articles, insights and examples on this site are general information, based on my experience. They are not professional, legal or financial advice for your specific business. Results described from past projects depend on many factors, and similar results are not guaranteed. Please get advice suited to your situation before making business decisions.',
          },
          {
            p: "I work to keep everything accurate and up to date, but I can't promise the site is always complete, current or free of errors.",
          },
        ],
      },
      {
        title: 'Contacting me',
        blocks: [
          {
            p: 'Sending a message or booking a call does not create a client relationship or any obligation on either side. Free consultations are offered at my discretion, depending on availability.',
          },
        ],
      },
      {
        title: 'Links to other websites',
        blocks: [
          {
            p: "This website links to other sites, such as LinkedIn, Clutch, GoodFirms and Instagram. I'm not responsible for their content, availability or privacy practices.",
          },
        ],
      },
      {
        title: 'Limitation of liability',
        blocks: [
          {
            p: 'This website is provided "as is". To the extent the law allows, I am not liable for any loss or damage arising from your use of the site, its content or any linked websites, including loss of data, revenue or profits.',
          },
        ],
      },
      {
        title: 'Availability',
        blocks: [{ p: 'I may update, change or take down any part of this website at any time, without notice.' }],
      },
      {
        title: 'Governing law',
        blocks: [{ p: 'These terms are governed by the laws of India. Any dispute will be handled by the courts of Bengaluru, Karnataka.' }],
      },
      {
        title: 'Changes to these terms',
        blocks: [
          {
            p: 'If these terms change, the updated version will be posted on this page with a new "Last updated" date. Continuing to use the site means you accept the updated terms.',
          },
        ],
      },
      {
        title: 'Contact',
        blocks: [{ p: `Questions about these terms? Email ${D.email}.` }],
      },
    ],
  },
];

/** Cookie Policy (PDF page 7), used by the cookie preferences panel. */
export const cookiePolicy = {
  summary:
    'This website keeps cookies to the bare minimum. There are no advertising cookies, no tracking across other sites and nothing that sells or shares your data.',
};
