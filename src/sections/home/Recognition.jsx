import { badges } from '../../config/content.js';
import { links } from '../../config/site.js';
import { FiveStars, ShopifyMark, SocialIcon } from '../../components/Icons.jsx';
import { SectionLabel } from '../../components/Ui.jsx';

const ext = (href) => (/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** Figma "10 · Recognition". */
export default function Recognition() {
  return (
    <section className="recognition" aria-labelledby="recognition-title">
      <div className="recognition__head">
        <SectionLabel data-reveal="">Recognition</SectionLabel>
        <h2 className="recognition__title" id="recognition-title" data-reveal="">
          <span>Not a brag, but</span>
          <em className="serif">I’m really good with Shopify and SEO.</em>
        </h2>
        <div className="rating-strip" data-reveal="">
          <span className="rating-strip__stars" role="img" aria-label="5 out of 5 stars">
            <FiveStars />
          </span>
          <p className="rating-strip__text">
            <strong>Rated 5 Stars</strong>
            <span aria-hidden="true">&nbsp;&nbsp;|&nbsp;&nbsp;</span>
            <span className="visually-hidden">, </span>Based on Clutch, GoodFirms and Shopify
          </p>
          <ul className="rating-strip__marks">
            <li>
              <a className="icon-button icon-button--sm" href={links.clutch} aria-label="Clutch reviews" {...ext(links.clutch)}>
                <SocialIcon id="clutch" size={18} />
              </a>
            </li>
            <li>
              <a className="icon-button icon-button--sm" href={links.goodfirms} aria-label="GoodFirms reviews" {...ext(links.goodfirms)}>
                <SocialIcon id="goodfirms" size={18} />
              </a>
            </li>
            <li>
              <a className="icon-button icon-button--sm" href={links.shopify} aria-label="Shopify partner" {...ext(links.shopify)}>
                <ShopifyMark size={20} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="recognition__row">
        <div className="recognition__spacer" />
        <ul className="badges">
          {badges.map((b) => (
            <li className="badge" key={b.title} data-reveal="">
              <span className="badge__mark" aria-hidden="true">
                {b.mark === 'shopify' ? <ShopifyMark size={24} /> : b.mark}
              </span>
              <span className="badge__text">
                <em className="serif badge__title">{b.title}</em>
                <span className="badge__sub">{b.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
