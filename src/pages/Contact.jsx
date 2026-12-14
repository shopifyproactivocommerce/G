import { useRef, useState } from 'react';
import { interestOptions, meetG } from '../config/content.js';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';
import SelectField from '../components/SelectField.jsx';
import { RevealImage } from '../components/Picture.jsx';
import { GridLines, Line, SectionLabel, SocialButtons } from '../components/Ui.jsx';
import { validateContact as validate } from '../lib/contact-schema.js';

const GENERIC_ERROR = 'Sorry, your message could not be sent. Please check your connection and try again.';

/**
 * Contact form → POST /api/contact (Vercel function, see api/contact.js),
 * which validates again on the server and stores the submission in Supabase.
 * Returns { ok, error?, fields? }.
 */
async function submitForm(data, honeypot) {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, website: honeypot, pageUrl: window.location.href }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.ok) return { ok: true };
    return { ok: false, error: body.error || GENERIC_ERROR, fields: body.fields };
  } catch {
    return { ok: false, error: GENERIC_ERROR };
  }
}

const FIELDS = {
  firstName: { label: 'First name', required: true, autoComplete: 'given-name' },
  lastName: { label: 'Last name', required: true, autoComplete: 'family-name' },
  company: { label: 'Store / company name', required: false, autoComplete: 'organization' },
  email: { label: 'Email', required: true, type: 'email', autoComplete: 'email' },
};

const initial = { firstName: '', lastName: '', company: '', email: '', interest: '', message: '', consent: false };

function Field({ name, value, error, onChange, onBlur }) {
  const f = FIELDS[name];
  const id = `field-${name}`;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {f.label}
        {f.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        name={name}
        type={f.type ?? 'text'}
        autoComplete={f.autoComplete}
        required={f.required}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export default function Contact() {
  const ref = useRef(null);
  const formRef = useRef(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const sending = status === 'sending';
  useSeo('/contact');
  usePageReveal(ref);

  const onChange = (e) => {
    const { name, type, checked, value } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    if (touched[name]) setErrors(validate(next));
  };
  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validate(values));
  };

  const shown = (name) => (touched[name] ? errors[name] : undefined);

  const focusFirstError = (found) => {
    const firstInvalid = Object.keys(initial).find((k) => found[k]);
    if (firstInvalid) formRef.current.querySelector(`#field-${firstInvalid}`)?.focus();
    return Boolean(firstInvalid);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return; // no double submissions
    const found = validate(values);
    setErrors(found);
    setTouched(Object.fromEntries(Object.keys(initial).map((k) => [k, true])));
    if (focusFirstError(found)) {
      setStatus(null);
      return;
    }

    setStatus('sending');
    setStatusMessage('Sending your message…');
    const result = await submitForm(values, honeypot);

    if (result.ok) {
      setValues(initial);
      setTouched({});
      setErrors({});
      setStatus('sent');
      setStatusMessage('Thanks! Your message has been sent. I’ll get back to you soon.');
      return;
    }
    if (result.fields && Object.keys(result.fields).length) {
      setErrors(result.fields);
      focusFirstError(result.fields);
    }
    setStatus('error');
    setStatusMessage(result.error);
  };

  return (
    <div className="page page--contact" ref={ref}>
      <main id="main" tabIndex={-1}>
        <section className="contact">
          <div className="contact__intro">
            <SectionLabel data-hero-copy="">Contact</SectionLabel>
            <h1 className="contact__title">
              <Line>Let’s grow</Line>
              <Line>
                <em className="serif">your store together.</em>
              </Line>
            </h1>
            <p className="contact__lead" data-hero-copy="">
              Tell me about your store, what you need and your timeline. A store URL, a few references or just an initial
              idea are all good places to start.
            </p>
            <div className="contact__find" data-hero-copy="">
              <p className="section-label">Find me</p>
              <SocialButtons />
            </div>
          </div>

          <form className="contact-form" ref={formRef} onSubmit={handleSubmit} noValidate aria-describedby="form-required-note">
            <p className="visually-hidden" id="form-required-note">
              Fields marked with an asterisk are required.
            </p>
            <div className="contact-form__row" data-hero-copy="">
              <Field name="firstName" value={values.firstName} error={shown('firstName')} onChange={onChange} onBlur={onBlur} />
              <Field name="lastName" value={values.lastName} error={shown('lastName')} onChange={onChange} onBlur={onBlur} />
            </div>
            <div data-hero-copy="">
              <Field name="company" value={values.company} error={shown('company')} onChange={onChange} onBlur={onBlur} />
            </div>
            <div data-hero-copy="">
              <Field name="email" value={values.email} error={shown('email')} onChange={onChange} onBlur={onBlur} />
            </div>

            <div className={`field field--select${shown('interest') ? ' has-error' : ''}`} data-hero-copy="">
              <SelectField
                id="field-interest"
                name="interest"
                label="Area of interest"
                placeholder="Select an area of interest"
                options={interestOptions}
                value={values.interest}
                required
                error={shown('interest')}
                onChange={onChange}
                onBlur={onBlur}
              />
            </div>

            <div className={`field${shown('message') ? ' has-error' : ''}`} data-hero-copy="">
              <label htmlFor="field-message">
                Your message<span aria-hidden="true"> *</span>
              </label>
              <textarea
                id="field-message"
                name="message"
                rows="6"
                required
                value={values.message}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={shown('message') ? 'true' : undefined}
                aria-describedby={shown('message') ? 'field-message-error' : undefined}
              />
              {shown('message') && (
                <p className="field__error" id="field-message-error">
                  {errors.message}
                </p>
              )}
            </div>

            <div className={`consent${shown('consent') ? ' has-error' : ''}`} data-hero-copy="">
              <input
                id="field-consent"
                type="checkbox"
                name="consent"
                checked={values.consent}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={shown('consent') ? 'true' : undefined}
                aria-describedby={shown('consent') ? 'field-consent-error' : undefined}
              />
              <label htmlFor="field-consent">
                I agree to my information being used to respond to my enquiry, in accordance with the privacy policy.
                <span aria-hidden="true"> *</span>
              </label>
              {shown('consent') && (
                <p className="field__error" id="field-consent-error">
                  {errors.consent}
                </p>
              )}
            </div>

            {/* Spam trap: invisible to people and screen readers; bots that fill it are ignored server-side. */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="field-website">Website</label>
              <input
                id="field-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="contact-form__submit" data-hero-copy="">
              <Button type="submit" arrow disabled={sending} aria-busy={sending || undefined}>
                {sending ? 'Sending…' : 'Send message'}
              </Button>
            </div>

            <p className={`form-status${status === 'error' ? ' is-error' : ''}`} role="status" aria-live="polite">
              {statusMessage && status ? statusMessage : ''}
            </p>
          </form>
        </section>

        {/* Figma "02 · Meet G" */}
        <section className="meet-g" aria-labelledby="meet-g-title">
          <GridLines />
          <div className="meet-g__row">
            <div className="meet-g__portrait">
              <RevealImage
                className="meet-g__photo"
                name={meetG.portrait.name}
                widths={[400, 613]}
                sizes="(max-width: 800px) calc(100vw - 32px), 400px"
                alt={meetG.portrait.alt}
                width="613"
                height="766"
              />
              <p className="meet-g__caption" data-reveal="">
                {meetG.portrait.caption}
              </p>
            </div>
            <div className="meet-g__story">
              <SectionLabel data-reveal="">{meetG.label}</SectionLabel>
              <h2 className="meet-g__title" id="meet-g-title" data-reveal="">
                <span>{meetG.title}</span> <em className="serif">{meetG.titleSerif}</em>
              </h2>
              <p className="body-l meet-g__text" data-reveal="">
                {meetG.story}
              </p>
              <dl className="meet-g__facts">
                {meetG.facts.map((f) => (
                  <div className="meet-g__fact" key={f.key} data-reveal="">
                    <dt className="section-label">{f.key}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>
      <Footer title="Have something" titleSerif="in mind?" body="Tell me about your store and what you need help with." />
    </div>
  );
}
