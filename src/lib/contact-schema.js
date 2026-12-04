/**
 * Contact form schema, shared by the browser (src/pages/Contact.jsx) and the
 * server function (api/contact.js) so validation can never drift apart.
 * The server always re-validates: never trust the browser.
 */
import { interestOptions } from '../config/content.js';

export const CONTACT_FIELDS = ['firstName', 'lastName', 'company', 'email', 'interest', 'message', 'consent'];

export const LIMITS = {
  firstName: 80,
  lastName: 80,
  company: 160,
  email: 254,
  message: 5000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trims strings and coerces types; unknown keys are dropped. */
export function normalizeContact(input = {}) {
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  return {
    firstName: str(input.firstName),
    lastName: str(input.lastName),
    company: str(input.company),
    email: str(input.email).toLowerCase(),
    interest: str(input.interest),
    message: str(input.message),
    consent: input.consent === true,
  };
}

/** Returns { field: message } for every invalid field (empty object = valid). */
export function validateContact(values) {
  const v = normalizeContact(values);
  const errors = {};
  const tooLong = (field, label) => {
    if (v[field].length > LIMITS[field]) errors[field] = `${label} must be ${LIMITS[field]} characters or fewer.`;
  };

  if (!v.firstName) errors.firstName = 'Please enter your first name.';
  else tooLong('firstName', 'First name');
  if (!v.lastName) errors.lastName = 'Please enter your last name.';
  else tooLong('lastName', 'Last name');
  tooLong('company', 'Store / company name');
  if (!v.email) errors.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(v.email) || v.email.length > LIMITS.email) errors.email = 'Please enter a valid email address.';
  if (!v.interest || !interestOptions.includes(v.interest)) errors.interest = 'Please choose an area of interest.';
  if (!v.message) errors.message = 'Please tell me a little about your project.';
  else tooLong('message', 'Message');
  if (!v.consent) errors.consent = 'Please confirm you agree to the privacy policy.';
  return errors;
}
