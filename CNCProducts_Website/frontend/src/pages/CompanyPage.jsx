import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function CompanyPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, page: null, clients: [], qa: [] });

  useEffect(() => {
    async function loadData() {
      try {
        if (slug === 'clients') {
          const clients = await contentService.getClients();
          setState({ loading: false, page: null, clients, qa: [] });
          return;
        }
        if (slug === 'qa') {
          const qa = await contentService.getQa();
          setState({ loading: false, page: null, clients: [], qa });
          return;
        }
        const page = await contentService.getPage(slug);
        setState({ loading: false, page, clients: [], qa: [] });
      } catch (error) {
        setState({ loading: false, page: null, clients: [], qa: [] });
      }
    }
    loadData();
  }, [slug]);

  usePageMeta({
    title: `${slug.replaceAll('-', ' ')} | E-CNC`,
    description: 'Company information rendered from the E-CNC CMS.',
  });

  if (state.loading) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading company page" /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      {state.page && (
        <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <SectionHeading eyebrow="Company" title={state.page.title} description={state.page.metaDescription} />
            <div className="prose-content mt-8 text-steel">
              <p>{state.page.content}</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-card">
            <img src={state.page.heroImageUrl} alt={state.page.title} className="h-full min-h-80 w-full object-cover" />
          </div>
        </div>
      )}

      {slug === 'clients' && (
        <div>
          <SectionHeading eyebrow="Company" title="Clients" description="Client relationships rendered dynamically from the API." />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {state.clients.map((client) => (
              <article key={client.id} className="rounded-[2rem] bg-white p-7 shadow-card">
                <h3 className="font-display text-2xl font-semibold">{client.name}</h3>
                <p className="mt-4 text-sm leading-7 text-steel">{client.summary}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {slug === 'qa' && (
        <div>
          <SectionHeading eyebrow="Company" title="Questions & Answers" description="Common production and process questions maintained from the admin panel." />
          <div className="mt-10 space-y-4">
            {state.qa.map((item) => (
              <article key={item.id} className="rounded-[2rem] bg-white p-7 shadow-card">
                <h3 className="font-display text-2xl font-semibold">{item.question}</h3>
                <p className="mt-4 text-sm leading-7 text-steel">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
