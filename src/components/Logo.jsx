/** G glyph logo (from the Figma "G Mark/Logo" export). */
export default function Logo({ className = '', title }) {
  return (

    <svg xmlns="http://www.w3.org/2000/svg" className={`logo ${className}`} 
      width="40" height="40"
      viewBox="0 0 40 40" 
      fill="none"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      >
      <path d="M8.8 1.6H38.4L32 9.6H12V30.4H28V24.8H20.8L25.6 18.4H36.8V38.4H3.2V7.2L8.8 1.6Z" fill="currentColor"/>
    </svg>
  );
}
