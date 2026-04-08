import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function HomePage() {
  const [state, setState] = useState({ loading: true, services: [], blog: [], portfolio: [], clients: [], contact: null });

  usePageMeta({
    title: 'E-CNC | Precision CNC Milling',
    description: 'Production-ready CNC milling, engineering investigation, and precision manufacturing support.',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [services, blog, portfolio, clients, contacts] = await Promise.all([
          contentService.getServices(),
          contentService.getBlog(0, 3),
          contentService.getPortfolio(0, 3),
          contentService.getClients(),
          contentService.getContacts(),
        ]);
        setState({
          loading: false,
          services,
          blog: blog.content,
          portfolio: portfolio.content,
          clients,
          contact: contacts[0] || null,
        });
      } catch (error) {
        setState((previous) => ({ ...previous, loading: false }));
      }
    }
    loadData();
  }, []);

  if (state.loading) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading homepage" /></div>;
  }

  return (
    <div>
      <section className="bg-hero-grid">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-28">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.28em] text-ember">Precision CNC Manufacturing</p>
            <h1 className="font-display text-5xl font-semibold leading-[1.05] text-ink md:text-6xl">
              Engineering-ready CNC milling for prototype speed and production discipline.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-steel">
              E-CNC helps industrial teams move from design intent to reliable machined parts with practical process planning, tight tolerances, and repeatable execution.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/services" className="rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white">Explore Services</Link>
              <Link to="/contact" className="rounded-full border border-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-ink">Talk to E-CNC</Link>
            </div>
          </div>
          <div className="rounded-[2rem] bg-white/80 p-8 shadow-card backdrop-blur">
            <div className="grid gap-6">
              {state.services.slice(0, 3).map((service) => (
                <div key={service.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Service</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-ink">{service.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-steel">{service.shortDescription}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <SectionHeading eyebrow="Core Services" title="Support that bridges product development and stable production." description="We focus on manufacturability, precision machining, and dependable communication across every phase." />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {state.services.map((service) => (
            <Link key={service.id} to={`/services/${service.slug}`} className="rounded-[2rem] bg-white p-7 shadow-card transition hover:-translate-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{service.slug.replaceAll('-', ' ')}</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">{service.title}</h3>
              <p className="mt-4 text-sm leading-7 text-steel">{service.shortDescription}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <SectionHeading eyebrow="Selected Work" title="Machined programs shaped by practical constraints and inspection discipline." description="Representative portfolio items showing how we solve for complexity, repeatability, and lead time." />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {state.portfolio.map((item) => (
            <Link key={item.id} to={`/work/portfolio/${item.slug}`} className="overflow-hidden rounded-[2rem] bg-white shadow-card">
              <img src={item.coverImageUrl} alt={item.title} className="h-64 w-full object-cover" />
              <div className="p-6">
                <h3 className="font-display text-2xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-steel">{item.challengeSummary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-8 rounded-[2.5rem] bg-ink px-8 py-10 text-white lg:grid-cols-[1fr_1fr] lg:px-12">
          <div>
            <SectionHeading eyebrow="Clients" title="Trusted by industrial teams that need dependable machining support." description="Sample clients seeded from the CMS and rendered from the API." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {state.clients.map((client) => (
              <div key={client.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                <h3 className="font-display text-xl font-semibold">{client.name}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{client.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <SectionHeading eyebrow="Latest Insights" title="Short manufacturing reads for better decisions earlier in the process." />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {state.blog.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="rounded-[2rem] bg-white p-7 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{post.categoryName}</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">{post.title}</h3>
              <p className="mt-4 text-sm leading-7 text-steel">{post.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-ink">
                Read article <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {state.contact && (
        <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
          <div className="rounded-[2.5rem] border border-slate-200 bg-white px-8 py-10 shadow-card lg:flex lg:items-center lg:justify-between lg:px-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Start a conversation</p>
              <h2 className="mt-3 font-display text-3xl font-semibold">Bring your next milling requirement into review.</h2>
              <p className="mt-4 text-steel">{state.contact.email} · {state.contact.phone}</p>
            </div>
            <Link to="/contact" className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white lg:mt-0">
              Contact E-CNC
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
