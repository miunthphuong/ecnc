import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function ServicesPage() {
  const [services, setServices] = useState(null);

  usePageMeta({
    title: 'Services | E-CNC',
    description: 'Explore E-CNC services for product development, engineering investigation, and production milling.',
  });

  useEffect(() => {
    contentService.getServices().then(setServices).catch(() => setServices([]));
  }, []);

  if (!services) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading services" /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <SectionHeading eyebrow="Services" title="Manufacturing support designed for decision speed and execution quality." description="Each service entry is driven by CMS data rather than hardcoded frontend content." />
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {services.map((service) => (
          <Link key={service.id} to={`/services/${service.slug}`} className="overflow-hidden rounded-[2rem] bg-white shadow-card">
            <img src={service.imageUrl} alt={service.title} className="h-56 w-full object-cover" />
            <div className="p-7">
              <h3 className="font-display text-2xl font-semibold">{service.title}</h3>
              <p className="mt-4 text-sm leading-7 text-steel">{service.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
