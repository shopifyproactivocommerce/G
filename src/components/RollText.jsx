/**
 * Letter-roll hover text (as on the reference): each letter slides up and a
 * copy rolls in from below with a small per-letter delay. The plain label stays
 * in the DOM for screen readers; the animated track is aria-hidden.
 * Only active on hover-capable fine pointers with motion allowed (see CSS).
 */
export default function RollText({ children, offset = 0 }) {
  const text = String(children);
  return (
    <span className="roll">
      <span className="roll__label">{text}</span>
      <span className="roll__track" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span
            key={i}
            className="roll__letter"
            data-letter={ch}
            style={{ '--roll-delay': `${(i + offset) * 0.016}s` }}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
