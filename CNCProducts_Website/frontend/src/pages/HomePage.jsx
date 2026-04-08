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
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-8 py-10 text-white lg:px-12">
          <div className="pointer-events-none absolute -left-28 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" />

          <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:pr-8">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-amber-300">Clients</p>
              <h2 className="font-display text-3xl font-semibold leading-tight text-white md:text-4xl">
                Trusted by industrial teams that need dependable machining support.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
                Long-term partnerships built on process stability, transparent engineering communication, and production-ready execution.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="font-display text-2xl font-semibold text-white">{state.clients.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-300">Active Partners</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="font-display text-2xl font-semibold text-white">24/7</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-300">Response Window</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="font-display text-2xl font-semibold text-white">FAI</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-300">Inspection Ready</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {state.clients.map((client) => (
                <article key={client.id} className="group rounded-[1.5rem] border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.03] p-5 backdrop-blur transition hover:-translate-y-0.5 hover:border-cyan-300/30">
                  <div className="flex items-center gap-3">
                    <img src={client.logoUrl} alt={client.name} className="h-10 w-20 rounded-lg border border-white/10 bg-white/90 object-contain p-1.5" />
                    <h3 className="font-display text-xl font-semibold text-white">{client.name}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{client.summary}</p>
                  <a href={client.websiteUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex text-xs font-bold uppercase tracking-[0.16em] text-cyan-300 transition group-hover:text-cyan-200">
                    Visit profile
                  </a>
                </article>
              ))}
            </div>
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
