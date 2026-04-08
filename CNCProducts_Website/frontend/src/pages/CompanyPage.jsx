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
    return <div className="page-shell"><LoadingState label="Loading company page" /></div>;
  }

  return (
    <div className="page-enter page-shell">
      {state.page && (
        <section className="section-reveal overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-card">
          <div className="grid gap-8 p-7 lg:grid-cols-[1fr_0.9fr] lg:p-10">
            <div>
              <p className="eyebrow-label text-ember">Company</p>
              <h1 className="headline-display mt-4 text-ink">{state.page.title}</h1>
              <p className="lead-copy mt-5 text-steel">{state.page.metaDescription}</p>
              <div className="prose-content mt-8 text-steel">
                <p>{state.page.content}</p>
              </div>
              <div className="mt-8 inline-flex rounded-full border border-slate-300 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel">
                Capability-led manufacturing partner
              </div>
            </div>
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50">
              <img src={state.page.heroImageUrl} alt={state.page.title} className="h-full min-h-80 w-full object-cover" />
            </div>
          </div>
        </section>
      )}

      {slug === 'clients' && (
        <section className="rounded-[2.5rem] border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-7 shadow-card lg:p-10">
          <SectionHeading eyebrow="Company" title="Clients" description="Manufacturing partnerships rendered from CMS with dynamic records." />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {state.clients.map((client, index) => (
              <article key={client.id} className="section-reveal lift-card rounded-[1.6rem] border border-slate-200 bg-white p-6" style={{ animationDelay: `${index * 45}ms` }}>
                <img src={client.logoUrl} alt={client.name} className="h-10 w-20 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1.5" />
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink">{client.name}</h3>
                <p className="mt-3 text-sm leading-7 text-steel">{client.summary}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {slug === 'qa' && (
        <section className="rounded-[2.5rem] bg-ink p-7 text-white shadow-card lg:p-10">
          <SectionHeading eyebrow="Company" title="Questions & Answers" description="Common production and process questions maintained from the admin panel." tone="light" />
          <div className="mt-10 space-y-4">
            {state.qa.map((item, index) => (
              <article key={item.id} className="section-reveal rounded-[1.5rem] border border-white/10 bg-white/5 p-6" style={{ animationDelay: `${index * 45}ms` }}>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-xs font-bold text-amber-200">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white">{item.question}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-300">{item.answer}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
