import { useRef, useState } from 'react';
import { interestOptions } from '../config/content.js';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';
import { Line, SectionLabel, SocialButtons } from '../components/Ui.jsx';

/**
 * Contact form — FRONTEND ONLY (no backend yet).
 *
 * Validation runs in the browser; on a valid submit `handleSubmit` currently
 * does NOT send anything — it only shows a notice. To connect a backend later,
 * replace the body of `submitForm` with your API call (fetch/POST) and keep
 * the rest of the component as is. Field `name` attributes are stable keys.
 */
async function submitForm(/* data */) {
  // TODO: integrate backend (e.g. fetch('/api/contact', { method: 'POST', body: JSON.stringify(data) }))
  return { ok: false, notConnected: true };
}

const FIELDS = {
  firstName: { label: 'First name', required: true, autoComplete: 'given-name' },
  lastName: { label: 'Last name', required: true, autoComplete: 'family-name' },
  company: { label: 'Store / company name', required: false, autoComplete: 'organization' },
  email: { label: 'Email', required: true, type: 'email', autoComplete: 'email' },
};

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.';
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.';
  if (!values.email.trim()) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (!values.interest) errors.interest = 'Please choose an area of interest.';
  if (!values.message.trim()) errors.message = 'Please tell me a little about your project.';
  if (!values.consent) errors.consent = 'Please confirm you agree to the privacy policy.';
  return errors;
}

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
  const [status, setStatus] = useState(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setTouched(Object.fromEntries(Object.keys(initial).map((k) => [k, true])));
    const firstInvalid = Object.keys(initial).find((k) => found[k]);
    if (firstInvalid) {
      setStatus(null);
      formRef.current.querySelector(`#field-${firstInvalid}`)?.focus();
      return;
    }
    const result = await submitForm(values);
    setStatus(result.ok ? 'sent' : 'not-connected');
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
              <label htmlFor="field-interest">
                Area of interest<span aria-hidden="true"> *</span>
              </label>
              <div className="select-wrap">
                <select
                  id="field-interest"
                  name="interest"
                  required
                  value={values.interest}
                  onChange={onChange}
                  onBlur={onBlur}
                  aria-invalid={shown('interest') ? 'true' : undefined}
                  aria-describedby={shown('interest') ? 'field-interest-error' : undefined}
                >
                  <option value="" disabled>
                    Select an area of interest
                  </option>
                  {interestOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <span className="select-wrap__chevron" aria-hidden="true">
                  ⌄
                </span>
              </div>
              {shown('interest') && (
                <p className="field__error" id="field-interest-error">
                  {errors.interest}
                </p>
              )}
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

            <div className="contact-form__submit" data-hero-copy="">
              <Button type="submit" arrow>
                Send message
              </Button>
            </div>

            <p className="form-status" role="status">
              {status === 'not-connected' && 'Thanks! The form is not connected yet, so this message was not sent.'}
              {status === 'sent' && 'Thanks! Your message has been sent.'}
            </p>
          </form>
        </section>
      </main>
      <Footer title="Have something" titleSerif="in mind?" body="Tell me about your store and what you need help with." />
    </div>
  );
}
