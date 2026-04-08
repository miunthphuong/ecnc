import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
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
      <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <SectionHeading eyebrow="Service" title={service.title} description={service.shortDescription} />
          <div className="prose-content mt-8 text-steel">
            <p>{service.description}</p>
          </div>
        </div>
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-card">
          <img src={service.imageUrl} alt={service.title} className="h-full min-h-80 w-full object-cover" />
        </div>
      </div>
    </div>
  );
}
