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
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <SectionHeading eyebrow="Contact" title="Bring a project, drawing package, or production requirement into review." description="Contact information is managed through the admin panel and rendered directly from the API." />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {contacts.map((contact) => (
          <div key={contact.id} className="rounded-[2rem] bg-white p-8 shadow-card">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Contact Record</p>
            <div className="mt-6 space-y-4 text-sm text-steel">
              <p><strong>Email:</strong> {contact.email}</p>
              <p><strong>Phone:</strong> {contact.phone}</p>
              <p><strong>Address:</strong> {contact.address}</p>
              <p><strong>Hours:</strong> {contact.workingHours}</p>
              <p><strong>Map:</strong> {contact.mapEmbedUrl}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
