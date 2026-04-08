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
      <div className="section-reveal rounded-[2.5rem] border border-slate-200 bg-white p-7 shadow-card lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[2rem] bg-ink px-7 py-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Services</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-5xl">
              Manufacturing support designed for decision speed and execution quality.
            </h1>
            <p className="mt-5 text-sm leading-7 text-slate-300">
              Structured service modules for development, investigation, and production-ready execution.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="font-display text-2xl font-semibold">{services.length}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-300">Service Lines</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="font-display text-2xl font-semibold">CNC</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-300">Core Expertise</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <Link key={service.id} to={`/services/${service.slug}`} className="stagger-item lift-card rounded-[1.4rem] border border-slate-200 bg-slate-50 p-5 hover:bg-white">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">{service.slug.replaceAll('-', ' ')}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-ink">{service.title}</h2>
                <p className="mt-3 text-sm leading-7 text-steel">{service.shortDescription}</p>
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
            className={`section-reveal lift-card group overflow-hidden rounded-[2rem] shadow-card ${index % 3 === 1 ? 'bg-ink text-white' : 'bg-white'}`}
            style={{ animationDelay: `${index * 55}ms` }}
          >
            <img src={service.imageUrl} alt={service.title} className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <div className="p-7">
              <h3 className={`font-display text-2xl font-semibold ${index % 3 === 1 ? 'text-white' : 'text-ink'}`}>{service.title}</h3>
              <p className={`mt-4 text-sm leading-7 ${index % 3 === 1 ? 'text-slate-300' : 'text-steel'}`}>{service.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
