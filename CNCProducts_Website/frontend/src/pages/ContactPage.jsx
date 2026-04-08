import { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function ContactPage() {
  const [contacts, setContacts] = useState(null);

  usePageMeta({
    title: 'Contact | E-CNC',
    description: 'Get in touch with E-CNC for CNC milling, engineering review, and production support.',
  });

  useEffect(() => {
    contentService.getContacts().then(setContacts).catch(() => setContacts([]));
  }, []);

  if (!contacts) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading contact information" /></div>;
  }

  return (
    <div className="page-enter page-shell">
      <section className="section-reveal rounded-[2.5rem] bg-ink p-7 text-white shadow-card lg:p-10">
        <SectionHeading
          eyebrow="Contact"
          title="Bring a project, drawing package, or production requirement into review."
          description="Contact information is managed through the admin panel and rendered directly from the API."
          tone="light"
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

      <div className="section-gap grid gap-6 lg:grid-cols-2">
        {contacts.map((contact) => (
          <div key={contact.id} className="section-reveal lift-card rounded-[2rem] border border-slate-200 bg-white p-8 shadow-card">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Contact Record</p>
            <div className="mt-6 grid gap-4 text-sm text-steel">
              <p><strong>Email:</strong> {contact.email}</p>
              <p><strong>Phone:</strong> {contact.phone}</p>
              <p><strong>Address:</strong> {contact.address}</p>
              <p><strong>Hours:</strong> {contact.workingHours}</p>
              <p><strong>Map:</strong> {contact.mapEmbedUrl}</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`mailto:${contact.email}`} className="rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white">
                Send Email
              </a>
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                Call Now
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
