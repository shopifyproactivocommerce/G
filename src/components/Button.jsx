import { TransitionLink } from './PageTransition.jsx';
import RollText from './RollText.jsx';
import { ArrowUpRight } from './Icons.jsx';

/**
 * Button / link styled per Figma.
 *   variant: 'primary' (cyan→blue gradient) | 'secondary' (10 % white)
 *   to:   internal route (page transition)  |  href: external / anchor
 */
export default function Button({ to, href, variant = 'primary', arrow = true, children, className = '', ...rest }) {
  const cls = `button button--${variant} ${className}`;
  const content = (
    <>
      <RollText>{children}</RollText>
      {arrow && <ArrowUpRight className="button__arrow" />}
    </>
  );

  if (to) {
    return (
      <TransitionLink to={to} className={cls} {...rest}>
        {content}
      </TransitionLink>
    );
  }
  if (href !== undefined) {
    const external = /^https?:\/\//.test(href);
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  );
}
