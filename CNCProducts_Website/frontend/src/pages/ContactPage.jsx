import { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

const CONTACT_INQUIRY_OPTIONS = [
  { value: 'SERVICE_REQUEST', label: 'Request CNC machining services' },
  { value: 'SERVICE_DISCOVERY', label: 'Explore service capabilities' },
  { value: 'COMPANY_INFO', label: 'Learn about your company' },
  { value: 'PARTNERSHIP', label: 'Partnership opportunity' },
  { value: 'OTHER', label: 'Other inquiry' },
];

const CALL_TIME_OPTIONS = [
  { value: 'BUSINESS_HOURS', label: 'Business hours (08:00 - 17:00)' },
  { value: 'EARLY_MORNING', label: 'Early morning (07:00 - 09:00)' },
  { value: 'LATE_MORNING', label: 'Late morning (09:00 - 12:00)' },
  { value: 'AFTERNOON', label: 'Afternoon (13:00 - 17:00)' },
  { value: 'EVENING', label: 'Evening (18:00 - 21:00)' },
];

const CONTACT_FIELD_ORDER = ['name', 'email', 'phone', 'inquiryType', 'message'];

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  phone: '',
  subject: '',
  message: '',
  inquiryType: '',
  preferredCallTime: 'BUSINESS_HOURS',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[(]?[0-9\s\-()]{7,20}$/;

function validateContactField(name, value) {
  const trimmed = String(value || '').trim();
  if (name === 'name') {
    if (!trimmed) {
      return 'Please enter your full name.';
    }
    if (trimmed.length < 2) {
      return 'Full name needs at least 2 characters.';
    }
  }
  if (name === 'email') {
    if (!trimmed) {
      return 'Please enter your email address.';
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Email format is not valid.';
    }
  }
  if (name === 'phone' && trimmed && !PHONE_REGEX.test(trimmed)) {
    return 'Phone number format looks incorrect.';
  }
  if (name === 'inquiryType' && !trimmed) {
    return 'Please choose a contact type.';
  }
  if (name === 'message') {
    if (!trimmed) {
      return 'Please enter your message.';
    }
    if (trimmed.length < 20) {
      return 'Message needs at least 20 characters.';
    }
  }
  return '';
}

function validateContactForm(form) {
  const keys = ['name', 'email', 'phone', 'inquiryType', 'message'];
  return keys.reduce((acc, key) => {
    const message = validateContactField(key, form[key]);
    if (message) {
      acc[key] = message;
    }
    return acc;
  }, {});
}

export default function ContactPage() {
  const [contacts, setContacts] = useState(null);
  const [contactTypes, setContactTypes] = useState(CONTACT_INQUIRY_OPTIONS);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitState, setSubmitState] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});

  usePageMeta({
    title: 'Contact | E-CNC',
    description: 'Get in touch with E-CNC for CNC milling, engineering review, and production support.',
  });

  useEffect(() => {
    contentService.getContacts().then(setContacts).catch(() => setContacts([]));

    contentService.getContactTypes()
      .then((types) => {
        const options = (types || [])
          .filter((type) => type?.active)
          .map((type) => ({ value: type.code, label: type.name }));
        if (options.length > 0) {
          setContactTypes(options);
        }
      })
      .catch(() => {
        setContactTypes(CONTACT_INQUIRY_OPTIONS);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (touchedFields[name]) {
        const nextMessage = validateContactField(name, value);
        setFieldErrors((current) => ({ ...current, [name]: nextMessage }));
      }
      return next;
    });
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateContactField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateContactForm(form);
    if (Object.keys(errors).length > 0) {
      setTouchedFields({ name: true, email: true, phone: true, inquiryType: true, message: true });
      setFieldErrors(errors);
      setSubmitState('error');
      setErrorMessage('Please review the highlighted fields and submit again.');
      const firstInvalidField = CONTACT_FIELD_ORDER.find((fieldName) => errors[fieldName]);
      if (firstInvalidField) {
        requestAnimationFrame(() => {
          const field = document.querySelector(`[name="${firstInvalidField}"]`);
          field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          field?.focus();
        });
      }
      return;
    }
    setSubmitState('loading');
    setErrorMessage('');
    setFieldErrors({});
    try {
      await contentService.submitContact(form);
      setSubmitState('success');
      setForm(INITIAL_FORM);
      setTouchedFields({});
      setFieldErrors({});
    } catch (err) {
      setSubmitState('error');
      setErrorMessage(err?.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  if (!contacts) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading contact information" /></div>;
  }

  const primaryContact = contacts[0];
  const mapSrc = primaryContact
    ? (primaryContact.mapEmbedUrl?.includes('output=embed')
      ? primaryContact.mapEmbedUrl
      : primaryContact.address
        ? `https://www.google.com/maps?q=${encodeURIComponent(primaryContact.address)}&output=embed`
        : primaryContact.mapEmbedUrl)
    : '';
  const mapLink = primaryContact?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(primaryContact.address)}`
    : primaryContact?.mapEmbedUrl || '';

  return (
    <div className="page-enter page-shell">

      {/* ── Hero panel ── */}
      <section className="section-reveal section-panel-dark rounded-[2.5rem] p-7 text-white lg:p-10">
        <SectionHeading
          eyebrow="Contact"
          title="Bring a project, drawing package, or production requirement into review."
          description="Our team responds within one business day for prototypes through full production runs."
          tone="light"
          containerClassName="max-w-4xl"
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">Response</p>
            <p className="mt-2 text-sm text-slate-300">Within one business day</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">Scope</p>
            <p className="mt-2 text-sm text-slate-300">Prototype to production</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">Support</p>
            <p className="mt-2 text-sm text-slate-300">DFM and process planning</p>
          </div>
        </div>
      </section>

      {/* ── Contact info + Form ── */}
      <div className="section-gap grid gap-8 lg:grid-cols-5">

        {/* Contact info sidebar */}
        {primaryContact && (
          <aside className="section-reveal lg:col-span-2">
            <div className="sticky top-28 rounded-[2rem] section-panel p-8">
              <p className="eyebrow-label text-ember">Get in touch</p>

              <ul className="mt-6 space-y-5 text-sm text-steel">
                {primaryContact.email && (
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-mist text-ink">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Email</p>
                      <a href={`mailto:${primaryContact.email}`} className="mt-0.5 break-all font-medium text-ink hover:text-ember transition-colors">
                        {primaryContact.email}
                      </a>
                    </div>
                  </li>
                )}
                {primaryContact.phone && (
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-mist text-ink">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Phone</p>
                      <a href={`tel:${primaryContact.phone.replace(/[^\d+]/g, '')}`} className="mt-0.5 font-medium text-ink hover:text-ember transition-colors">
                        {primaryContact.phone}
                      </a>
                    </div>
                  </li>
                )}
                {primaryContact.address && (
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-mist text-ink">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Address</p>
                      <p className="mt-0.5 font-medium text-ink">{primaryContact.address}</p>
                    </div>
                  </li>
                )}
                {primaryContact.workingHours && (
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-mist text-ink">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Working Hours</p>
                      <p className="mt-0.5 font-medium text-ink">{primaryContact.workingHours}</p>
                    </div>
                  </li>
                )}
              </ul>

              <div className="mt-8 flex flex-col gap-3">
                {primaryContact.email && (
                  <a href={`mailto:${primaryContact.email}`} className="flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-80">
                    Send Email
                  </a>
                )}
                {primaryContact.phone && (
                  <a href={`tel:${primaryContact.phone.replace(/[^\d+]/g, '')}`} className="flex items-center justify-center gap-2 rounded-full border border-ink px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-white">
                    Call Now
                  </a>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Contact form */}
        <div className={`section-reveal ${primaryContact ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
          <div className="section-panel rounded-[2rem] p-8">
            <p className="eyebrow-label text-ember">Send a message</p>
            <h2 className="mt-2 text-2xl font-bold text-ink">Tell us about your project</h2>
            <p className="mt-1 text-sm text-steel">Fill in the form below and our team will review your requirements and respond promptly.</p>

            {submitState === 'success' ? (
              <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                  <svg className="h-7 w-7 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-green-800">Message sent!</h3>
                <p className="mt-1 text-sm text-green-700">Thank you for reaching out. We will get back to you within one business day.</p>
                <button
                  onClick={() => setSubmitState('idle')}
                  className="mt-5 rounded-full bg-ink px-5 py-2 text-xs font-bold uppercase tracking-wide text-white hover:opacity-80"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 grid gap-5" noValidate>
                {/* Row 1: Name + Email */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cf-name" className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                      Full Name <span className="text-ember">*</span>
                    </label>
                    <input
                      id="cf-name"
                      name="name"
                      type="text"
                      required
                      onBlur={handleBlur}
                      aria-invalid={Boolean(fieldErrors.name)}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Smith"
                      className={`mt-1.5 w-full rounded-xl bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:ring-2 ${fieldErrors.name ? 'border border-red-300 focus:border-red-400 focus:ring-red-200' : 'border border-slate-200 focus:border-ember focus:ring-ember/20'}`}
                    />
                    {fieldErrors.name && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="cf-email" className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                      Email Address <span className="text-ember">*</span>
                    </label>
                    <input
                      id="cf-email"
                      name="email"
                      type="email"
                      required
                      onBlur={handleBlur}
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={form.email}
                      onChange={handleChange}
                      placeholder="john@company.com"
                      className={`mt-1.5 w-full rounded-xl bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:ring-2 ${fieldErrors.email ? 'border border-red-300 focus:border-red-400 focus:ring-red-200' : 'border border-slate-200 focus:border-ember focus:ring-ember/20'}`}
                    />
                    {fieldErrors.email && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.email}</p>}
                  </div>
                </div>

                {/* Row 2: Company + Phone */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cf-company" className="block text-xs font-bold uppercase tracking-wide text-ink/60">Company</label>
                    <input
                      id="cf-company"
                      name="company"
                      type="text"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="Acme Corp"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="cf-phone" className="block text-xs font-bold uppercase tracking-wide text-ink/60">Phone</label>
                    <input
                      id="cf-phone"
                      name="phone"
                      type="tel"
                      onBlur={handleBlur}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+1 555 000 0000"
                      className={`mt-1.5 w-full rounded-xl bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:ring-2 ${fieldErrors.phone ? 'border border-red-300 focus:border-red-400 focus:ring-red-200' : 'border border-slate-200 focus:border-ember focus:ring-ember/20'}`}
                    />
                    {fieldErrors.phone && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.phone}</p>}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cf-inquiry-type" className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                      Contact type <span className="text-ember">*</span>
                    </label>
                    <select
                      id="cf-inquiry-type"
                      name="inquiryType"
                      required
                      onBlur={handleBlur}
                      aria-invalid={Boolean(fieldErrors.inquiryType)}
                      value={form.inquiryType}
                      onChange={handleChange}
                      className={`mt-1.5 w-full rounded-xl bg-mist px-4 py-2.5 text-sm text-ink outline-none transition focus:ring-2 ${fieldErrors.inquiryType ? 'border border-red-300 focus:border-red-400 focus:ring-red-200' : 'border border-slate-200 focus:border-ember focus:ring-ember/20'}`}
                    >
                      <option value="" disabled>Select contact type</option>
                      {contactTypes.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    {fieldErrors.inquiryType && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.inquiryType}</p>}
                  </div>
                  <div>
                    <label htmlFor="cf-preferred-call-time" className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                      Preferred call time
                    </label>
                    <select
                      id="cf-preferred-call-time"
                      name="preferredCallTime"
                      value={form.preferredCallTime}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-mist px-4 py-2.5 text-sm text-ink outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/20"
                    >
                      {CALL_TIME_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label htmlFor="cf-subject" className="block text-xs font-bold uppercase tracking-wide text-ink/60">Subject</label>
                  <input
                    id="cf-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="e.g. 5-axis milling quote for aerospace bracket"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/20"
                  />
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="cf-message" className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                    Message <span className="text-ember">*</span>
                  </label>
                  <textarea
                    id="cf-message"
                    name="message"
                    required
                    rows={5}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(fieldErrors.message)}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe your part, material, tolerances, quantity, and target delivery..."
                    className={`mt-1.5 w-full resize-none rounded-xl bg-mist px-4 py-2.5 text-sm text-ink placeholder-slate-400 outline-none transition focus:ring-2 ${fieldErrors.message ? 'border border-red-300 focus:border-red-400 focus:ring-red-200' : 'border border-slate-200 focus:border-ember focus:ring-ember/20'}`}
                  />
                  {fieldErrors.message && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.message}</p>}
                </div>

                {submitState === 'error' && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>
                )}

                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs text-steel">Fields marked <span className="text-ember font-bold">*</span> are required.</p>
                  <button
                    type="submit"
                    disabled={submitState === 'loading'}
                    className="rounded-full bg-ember px-7 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm transition-opacity hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitState === 'loading' ? 'Sending…' : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {primaryContact && mapSrc && (
        <section className="section-gap section-reveal">
          <div className="section-panel overflow-hidden rounded-[2.5rem] p-6 lg:p-8">
            <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
              <div>
                <p className="eyebrow-label text-ember">Location</p>
                <h2 className="font-display text-4xl font-semibold uppercase leading-none text-ink">Visit Or Locate E-CNC</h2>
                <p className="mt-4 text-base leading-7 text-steel">
                  Use the map below to find our company location and plan a visit, pickup, or project review meeting.
                </p>
                {primaryContact.address && <p className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-ink">{primaryContact.address}</p>}
                {mapLink && (
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="cta-button-secondary mt-6"
                  >
                    Open In Maps
                  </a>
                )}
              </div>

              <div className="overflow-hidden rounded-[1.8rem] border border-slate-200 bg-slate-100">
                <iframe
                  title="E-CNC Company Location"
                  src={mapSrc}
                  className="h-[22rem] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

