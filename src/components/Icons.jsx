/* Inline SVG icons exported from Figma (no extra requests). All decorative → aria-hidden. */

const base = { 'aria-hidden': true, focusable: 'false', fill: 'none' };

export const ArrowUpRight = ({ size = 12, stroke = 1.4, className }) => (
  <svg {...base} className={className} width={size} height={size} viewBox="0 0 12 12">
    <path d="M2 10L10 2M10 8V2H4" stroke="currentColor" strokeWidth={stroke} />
  </svg>
);

export const ArrowCta = ({ className }) => (
  <svg {...base} className={className} width="96" height="96" viewBox="0 0 96 96">
    <path d="M16 80L80 16M80 64V16H32" stroke="currentColor" strokeWidth="7.2" />
  </svg>
);

export const Chevron = ({ direction = 'next' }) => (
  <svg {...base} width="20" height="20" viewBox="0 0 20 20" style={direction === 'prev' ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M4 10H16M12 14L16 10L12 6" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const PlayIcon = () => (
  <svg {...base} width="72" height="72" viewBox="0 0 72 72">
    <rect width="72" height="72" rx="36" fill="#fff" fillOpacity="0.08" />
    <rect x="0.5" y="0.5" width="71" height="71" rx="35.5" stroke="#fff" strokeOpacity="0.35" />
    <path d="M46 36L31 43.7942V28.2058L46 36Z" fill="currentColor" />
  </svg>
);

export const FiveStars = () => (
  <svg {...base} width="112" height="20" viewBox="0 0 112 20">
    {[0, 23, 46, 69, 92].map((x) => (
      <path key={x} transform={`translate(${x} 0)`} d="M10 1L12.6 6.8L19 7.4L14.2 11.6L15.6 18L10 14.7L4.4 18L5.8 11.6L1 7.4L7.4 6.8L10 1Z" fill="#17C1FE" />
    ))}
  </svg>
);

export const SocialIcon = ({ id, size = 20 }) => {
  const props = { ...base, width: size, height: size, viewBox: '0 0 20 20' };
  switch (id) {
    case 'linkedin':
      return (
        <svg {...props}>
          <path d="M5.5 7.5H2.5V17.5H5.5V7.5Z" fill="currentColor" />
          <path d="M4 5.8C4.99411 5.8 5.8 4.99411 5.8 4C5.8 3.00589 4.99411 2.2 4 2.2C3.00589 2.2 2.2 3.00589 2.2 4C2.2 4.99411 3.00589 5.8 4 5.8Z" fill="currentColor" />
          <path d="M8 7.5H11V9C11.6 8 12.7 7.3 14.2 7.3C16.6 7.3 17.5 8.9 17.5 11.4V17.5H14.5V12C14.5 10.8 14.2 9.9 13 9.9C11.8 9.9 11 10.8 11 12V17.5H8V7.5Z" fill="currentColor" />
        </svg>
      );
    case 'clutch':
      return (
        <svg {...props}>
          <path d="M15.2 5.2C14.2385 4.17934 12.9925 3.471 11.6237 3.16675C10.2549 2.86251 8.82618 2.97638 7.52282 3.49363C6.21946 4.01088 5.10148 4.90765 4.31376 6.06774C3.52605 7.22782 3.1049 8.59775 3.1049 10C3.1049 11.4022 3.52605 12.7722 4.31376 13.9323C5.10148 15.0924 6.21946 15.9891 7.52282 16.5064C8.82618 17.0236 10.2549 17.1375 11.6237 16.8332C12.9925 16.529 14.2385 15.8207 15.2 14.8" stroke="currentColor" strokeWidth="2.2" />
          <path d="M10 12.4C11.3255 12.4 12.4 11.3255 12.4 10C12.4 8.67452 11.3255 7.6 10 7.6C8.67452 7.6 7.6 8.67452 7.6 10C7.6 11.3255 8.67452 12.4 10 12.4Z" fill="#17C1FE" />
        </svg>
      );
    case 'goodfirms':
      return (
        <svg {...props}>
          <path d="M16.5 6C15.7564 4.48442 14.5039 3.27831 12.9614 2.59243C11.4188 1.90655 9.68428 1.7845 8.06088 2.24762C6.43748 2.71074 5.02843 3.72958 4.07994 5.1261C3.13145 6.52262 2.70383 8.20803 2.87181 9.88782C3.03979 11.5676 3.79268 13.135 4.99893 14.316C6.20518 15.4971 7.78808 16.2167 9.47104 16.3492C11.154 16.4817 12.83 16.0186 14.2062 15.0408C15.5824 14.0631 16.5713 12.6328 17 11H10.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M13.5 11V16" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...props}>
          <path d="M7 2H13C15.7614 2 18 4.23858 18 7V13C18 15.7614 15.7614 18 13 18H7C4.23858 18 2 15.7614 2 13V7C2 4.23858 4.23858 2 7 2Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13.6 10C13.6 11.9882 11.9882 13.6 10 13.6C8.01177 13.6 6.4 11.9882 6.4 10C6.4 8.01177 8.01177 6.4 10 6.4C11.9882 6.4 13.6 8.01177 13.6 10Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M14.6 6.4C15.1523 6.4 15.6 5.95228 15.6 5.4C15.6 4.84772 15.1523 4.4 14.6 4.4C14.0477 4.4 13.6 4.84772 13.6 5.4C13.6 5.95228 14.0477 6.4 14.6 6.4Z" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
};

export const ShopifyMark = ({ size = 24 }) => (
  <svg {...base} width={size} height={size} viewBox="0 0 24 24">
    <path d="M8.2 6.6C8.2 3.6 9.7 2 12 2C14.3 2 15.8 3.6 15.8 6.6" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4.4 6.4H19.6L18.4 22H5.6L4.4 6.4Z" fill="currentColor" />
    <path d="M14.5 10.4C13.9 9.9 13.1 9.6 12.2 9.6C10.8 9.6 9.9 10.4 9.9 11.4C9.9 13.8 14.4 13.1 14.4 15.5C14.4 16.7 13.3 17.6 11.8 17.6C10.8 17.6 9.8 17.2 9.3 16.6" stroke="#000" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
