/** G glyph logo (from the Figma "G Mark/Logo" export). */
export default function Logo({ className = '', title }) {
  return (
    <svg
      className={`logo ${className}`}
      viewBox="0 0 27 41"
      width="27"
      height="41"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M17.7424 34.9968H8.3728L5.096 31.6688V23.784H12.1616V19.688H1V33.768L6.3248 39.4H19.7392L25.064 33.768V6.632L19.7392 1H6.3248L1 6.632V13.0832H5.096V8.7312L8.3216 5.4032H17.6912L20.3536 8.1168V32.2832L17.7424 34.9968Z"
      />
    </svg>
  );
}
