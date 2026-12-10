import { useEffect, useId, useRef, useState } from 'react';

/**
 * Styled single-select dropdown (WAI-ARIA "select-only combobox" pattern),
 * used instead of a native <select> so the open list matches the site.
 * Same contract as a native select for the form: onChange / onBlur receive
 * { target: { name, value } }.
 *
 * Keyboard: ↓ ↑ Enter Space open · ↓ ↑ Home End move · Enter Space select ·
 * Esc / Tab close · typing a letter jumps to the matching option.
 */
export default function SelectField({ id, name, label, placeholder, options, value, required, error, onChange, onBlur }) {
  const uid = useId();
  const listId = `${uid}-list`;
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const optionId = (i) => `${uid}-opt-${i}`;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: '', timer: 0 });

  const selected = options.indexOf(value);

  const openList = (index = selected >= 0 ? selected : 0) => {
    setActive(index);
    setOpen(true);
  };
  const close = () => setOpen(false);
  const choose = (i) => {
    if (i >= 0 && options[i] !== value) onChange({ target: { name, value: options[i] } });
    close();
  };

  // Close when clicking/tapping anywhere outside.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // Keep the highlighted option in view (only matters if the list ever scrolls).
  useEffect(() => {
    if (open && active >= 0) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  const typeAhead = (key) => {
    const t = typed.current;
    clearTimeout(t.timer);
    t.text += key.toLowerCase();
    t.timer = setTimeout(() => (t.text = ''), 600);
    const from = open ? active : selected;
    const order = options.map((_, i) => (from + 1 + i) % options.length);
    const match =
      order.find((i) => options[i].toLowerCase().startsWith(t.text)) ??
      order.find((i) => options[i].toLowerCase().startsWith(t.text[0]));
    if (match === undefined) return;
    if (open) setActive(match);
    else openList(match);
  };

  const onKeyDown = (e) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        openList(e.key === 'Home' ? 0 : last);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        typeAhead(e.key);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => Math.min(a + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey) choose(active);
        else setActive((a) => Math.max(a - 1, 0));
        break;
      case 'Home':
      case 'End':
        e.preventDefault();
        setActive(e.key === 'Home' ? 0 : last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'Tab':
        close();
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(e.key);
    }
  };

  return (
    <div className={`select-field${open ? ' is-open' : ''}${selected < 0 ? ' is-empty' : ''}`} ref={rootRef}>
      {/* Not a <label for>: a combobox <div> is not a labelable element. Clicking it still focuses the field. */}
      <label id={labelId} onClick={() => triggerRef.current?.focus()}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <div className="select-field__control">
        <div
          ref={triggerRef}
          id={id}
          className="select-field__trigger"
          role="combobox"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-controls={listId}
          aria-expanded={open}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          onClick={() => (open ? close() : openList())}
          onKeyDown={onKeyDown}
          onBlur={() => {
            close();
            onBlur?.({ target: { name, value } });
          }}
        >
          <span className="select-field__value">{selected >= 0 ? options[selected] : placeholder}</span>
          <svg className="select-field__chevron" aria-hidden="true" focusable="false" fill="none" width="14" height="14" viewBox="0 0 14 14">
            <path d="M2.5 5L7 9.5L11.5 5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>
        <ul
          ref={listRef}
          id={listId}
          className="select-field__list"
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          data-lenis-prevent=""
          // Keep focus on the combobox while clicking an option.
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((o, i) => (
            <li
              key={o}
              id={optionId(i)}
              role="option"
              aria-selected={i === selected}
              className={`select-field__option${i === active ? ' is-active' : ''}`}
              onMouseMove={() => active !== i && setActive(i)}
              onClick={() => choose(i)}
            >
              <span>{o}</span>
              <svg className="select-field__check" aria-hidden="true" focusable="false" fill="none" width="14" height="14" viewBox="0 0 14 14">
                <path d="M2.5 7.2L5.6 10.2L11.5 3.8" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
