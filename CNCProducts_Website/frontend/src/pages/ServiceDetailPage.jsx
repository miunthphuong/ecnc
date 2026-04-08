import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);

  useEffect(() => {
    contentService.getService(slug).then(setService).catch(() => setService(false));
  }, [slug]);

  usePageMeta({
    title: service ? `${service.title} | E-CNC` : 'Service | E-CNC',
    description: service?.metaDescription || 'Service detail page for E-CNC.',
  });

  if (service === null) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading service" /></div>;
  }

  if (service === false) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><p>Service not found.</p></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <section className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-card">
        <div className="grid gap-8 p-7 lg:grid-cols-[0.95fr_1.05fr] lg:p-10">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Service</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">{service.title}</h1>
            <p className="mt-5 text-base leading-8 text-steel">{service.shortDescription}</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Delivery</p>
                <p className="mt-2 text-sm text-steel">Prototype to production transition support.</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Quality</p>
                <p className="mt-2 text-sm text-steel">Inspection-first execution with traceable outputs.</p>
              </div>
            </div>

            <div className="prose-content mt-8 text-steel">
              <p>{service.description}</p>
            </div>

            <div className="mt-8 rounded-2xl bg-ink px-6 py-5">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber-300">Service Promise</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Practical engineering communication, realistic delivery commitments, and repeatable machining discipline.
              </p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="sticky top-24 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50">
              <img src={service.imageUrl} alt={service.title} className="h-full min-h-80 w-full object-cover" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
