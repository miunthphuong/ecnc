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
    <div className="page-enter page-shell">
      <div className="section-panel section-grid-frame section-reveal rounded-[2.5rem] p-7 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <p className="eyebrow-label text-ember">Services</p>
            <h1 className="headline-display text-ink">Structured Support For Product Development And Production</h1>
            <p className="lead-copy mt-5 max-w-2xl text-steel">
              The service index now follows a cleaner, more corporate rhythm with clear capability clusters, stronger hierarchy, and image-led cards.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="grid-card rounded-[1.5rem] p-5">
                <p className="font-display text-4xl font-semibold text-ink">{services.length}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Service Lines</p>
              </div>
              <div className="grid-card rounded-[1.5rem] p-5">
                <p className="font-display text-4xl font-semibold text-ink">DFM</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Engineering Review</p>
              </div>
              <div className="grid-card rounded-[1.5rem] p-5">
                <p className="font-display text-4xl font-semibold text-ink">CNC</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Core Capability</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <Link key={service.id} to={`/services/${service.slug}`} className="stagger-item lift-card rounded-[1.6rem] grid-card p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{service.slug.replaceAll('-', ' ')}</p>
                <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-none text-ink">{service.title}</h2>
                <p className="mt-3 text-base leading-7 text-steel">{service.shortDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="section-gap grid gap-7 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => (
          <Link
            key={service.id}
            to={`/services/${service.slug}`}
            className={`section-reveal lift-card group overflow-hidden rounded-[2rem] ${index % 3 === 1 ? 'section-panel-dark text-white' : 'grid-card'}`}
            style={{ animationDelay: `${index * 55}ms` }}
          >
            <img src={service.imageUrl} alt={service.title} className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <div className="p-7">
              <h3 className={`font-display text-3xl font-semibold uppercase leading-none ${index % 3 === 1 ? 'text-white' : 'text-ink'}`}>{service.title}</h3>
              <p className={`mt-4 text-base leading-7 ${index % 3 === 1 ? 'text-slate-300' : 'text-steel'}`}>{service.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
