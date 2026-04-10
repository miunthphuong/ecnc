import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

const HOME_SECTION_HEADING_CLASS = 'text-[clamp(1.56rem,3.05vw,2.85rem)] leading-[1.02]';
const HOME_SECTION_CONTAINER_CLASS = 'max-w-none';

export default function HomePage() {
  const [state, setState] = useState({
    loading: true,
    services: [],
    blog: [],
    portfolio: [],
    clients: [],
    qa: [],
    contact: null,
  });

  usePageMeta({
    title: 'E-CNC | Precision CNC Milling',
    description: 'Production-ready CNC milling, engineering investigation, and precision manufacturing support.',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [services, blog, portfolio, clients, qa, contacts] = await Promise.all([
          contentService.getServices(),
          contentService.getBlog(0, 3),
          contentService.getPortfolio(0, 4),
          contentService.getClients(),
          contentService.getQa(),
          contentService.getContacts(),
        ]);
        setState({
          loading: false,
          services,
          blog: blog.content,
          portfolio: portfolio.content,
          clients,
          qa,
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

  const featuredPortfolio = state.portfolio[0];
  const portfolioGrid = state.portfolio.slice(1, 3);
  const latestServices = [...state.services].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 3);
  const latestClients = [...state.clients].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 4);
  const latestQa = [...state.qa].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 4);

  return (
    <div className="page-enter">
      <section className="page-shell pt-8 lg:pt-10">
        <div className="section-panel section-grid-frame overflow-hidden rounded-[2.75rem]">
          <div className="relative grid gap-10 px-7 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-14">
            <div className="relative z-10">
              <p className="eyebrow-label text-ember">Your CNC Manufacturing Partner</p>
              <h1 className="headline-display max-w-4xl text-ink">
                Precision parts, disciplined process, and production-ready execution.
              </h1>
              <p className="lead-copy mt-6 max-w-2xl text-steel">
                E-CNC works with industrial teams to turn design intent into stable machining outcomes through engineering review, repeatable milling strategy, and reliable communication.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/services" className="cta-button">
                  Explore Services
                </Link>
                <Link to="/contact" className="cta-button-secondary">
                  Start Your Project
                </Link>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="grid-card rounded-[1.5rem] p-5">
                  <p className="font-display text-4xl font-semibold text-ink">{state.services.length}</p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Service Tracks</p>
                </div>
                <div className="grid-card rounded-[1.5rem] p-5">
                  <p className="font-display text-4xl font-semibold text-ink">{state.clients.length}</p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Client Programs</p>
                </div>
                <div className="grid-card rounded-[1.5rem] p-5">
                  <p className="font-display text-4xl font-semibold text-ink">FAI</p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-steel">Inspection Mindset</p>
                </div>
              </div>
            </div>

            <div className="relative z-10 grid gap-4">
              {state.services.slice(0, 3).map((service, index) => (
                <Link
                  key={service.id}
                  to={`/services/${service.slug}`}
                  className={`lift-card rounded-[1.75rem] border p-5 ${index === 1 ? 'section-panel-dark text-white' : 'grid-card'}`}
                >
                  <p className={`text-xs font-bold uppercase tracking-[0.2em] ${index === 1 ? 'text-sand' : 'text-ember'}`}>What We Do</p>
                  <h2 className={`mt-3 font-display text-3xl font-semibold ${index === 1 ? 'text-white' : 'text-ink'}`}>{service.title}</h2>
                  <p className={`mt-3 text-base leading-7 ${index === 1 ? 'text-slate-300' : 'text-steel'}`}>{service.shortDescription}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell">
        <SectionHeading
          eyebrow="What We Do"
          title="Capabilities That Move From Product Review To Stable Production"
          description="Selected service tracks only. Open the full service catalog when you need the complete capability matrix."
          titleClassName={HOME_SECTION_HEADING_CLASS}
          containerClassName={HOME_SECTION_CONTAINER_CLASS}
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {latestServices.map((service) => (
            <Link key={service.id} to={`/services/${service.slug}`} className="lift-card overflow-hidden rounded-[2rem] grid-card">
              {service.imageUrl && <img src={service.imageUrl} alt={service.title} className="h-60 w-full object-cover" />}
              <div className="p-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Service</p>
                <h3 className="mt-3 font-display text-3xl font-semibold text-ink">{service.title}</h3>
                <p className="mt-4 text-base leading-7 text-steel">{service.shortDescription}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                  Learn More <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <Link to="/services" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
            See More Services <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="page-shell">
        <div className="section-panel overflow-hidden rounded-[2.5rem] px-7 py-8 lg:px-10 lg:py-10">
          <SectionHeading
            eyebrow="Portfolio"
            title="A World Of Optimized Products"
            description="Selected programs showing how engineering constraints are translated into dependable machining and finished-part quality."
            titleClassName={HOME_SECTION_HEADING_CLASS}
            containerClassName={HOME_SECTION_CONTAINER_CLASS}
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {featuredPortfolio && (
              <Link to={`/work/portfolio/${featuredPortfolio.slug}`} className="lift-card overflow-hidden rounded-[2rem] grid-card">
                <img src={featuredPortfolio.coverImageUrl} alt={featuredPortfolio.title} className="h-[25rem] w-full object-cover" />
                <div className="p-7 lg:p-8">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">Featured Program</p>
                  <h3 className="mt-3 font-display text-4xl font-semibold text-ink">{featuredPortfolio.title}</h3>
                  <p className="mt-4 text-base leading-7 text-steel">{featuredPortfolio.solutionSummary}</p>
                </div>
              </Link>
            )}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {portfolioGrid.map((item) => (
                <Link key={item.id} to={`/work/portfolio/${item.slug}`} className="lift-card flex gap-4 rounded-[1.75rem] grid-card p-4">
                  <img src={item.coverImageUrl} alt={item.title} className="h-28 w-28 rounded-[1.1rem] object-cover sm:h-32 sm:w-32" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Portfolio</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-none text-ink">{item.title}</h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-steel">{item.challengeSummary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <Link to="/work/portfolio" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
              View The E-CNC Portfolio <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="page-shell">
        <div className="section-panel-dark overflow-hidden rounded-[2.5rem] px-7 py-9 text-white lg:px-10 lg:py-10">
          <SectionHeading
            eyebrow="Our Clients"
            title="Trusted By Teams That Need Repeatable Manufacturing Support"
            description="Logo-led presentation and concise client cards mirror the reference structure while keeping the site connected to your CMS data."
            tone="light"
            titleClassName={HOME_SECTION_HEADING_CLASS}
            containerClassName={HOME_SECTION_CONTAINER_CLASS}
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {latestClients.map((client) => (
              <article key={client.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <div className="logo-cloud flex h-20 items-center justify-center rounded-[1.1rem] p-4">
                  <img src={client.logoUrl} alt={client.name} className="max-h-10 w-full object-contain" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-white">{client.name}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{client.summary}</p>
              </article>
            ))}
          </div>

          <div className="mt-7">
            <Link to="/company/clients" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white">
              See More Clients <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {latestQa.length > 0 && (
        <section className="page-shell">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Common Questions Before A Program Starts"
            description="Structured FAQ blocks help the homepage read more like a serious engineering partner site, similar to the reference experience."
            titleClassName={HOME_SECTION_HEADING_CLASS}
            containerClassName={HOME_SECTION_CONTAINER_CLASS}
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {latestQa.map((item, index) => (
              <article key={item.id} className="lift-card rounded-[1.85rem] grid-card p-6">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efe2cf] text-sm font-bold text-ink">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold leading-none text-ink">{item.question}</h3>
                    <p className="mt-4 text-base leading-7 text-steel">{item.answer}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <Link to="/company/qa" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
              See More Q&A <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      <section className="page-shell pt-0">
        <SectionHeading
          eyebrow="Insights"
          title="Latest Reads From The Shop Floor"
          description="Editorial cards echo the reference site's publishing blocks while keeping your existing CMS-driven blog structure."
          titleClassName={HOME_SECTION_HEADING_CLASS}
          containerClassName={HOME_SECTION_CONTAINER_CLASS}
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {state.blog.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="lift-card overflow-hidden rounded-[2rem] grid-card">
              {post.coverImageUrl && <img src={post.coverImageUrl} alt={post.title} className="h-56 w-full object-cover" />}
              <div className="p-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{post.categoryName}</p>
                <h3 className="mt-3 font-display text-3xl font-semibold leading-none text-ink">{post.title}</h3>
                <p className="mt-4 text-base leading-7 text-steel">{post.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                  Read Article <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <Link to="/blog" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
            See More Articles <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {state.contact && (
        <section className="page-shell pt-0 pb-20">
          <div className="section-panel-dark overflow-hidden rounded-[2.5rem] px-8 py-10 text-white lg:flex lg:items-center lg:justify-between lg:px-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-sand">Start Your Project</p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-none text-white">Bring Your Next Requirement Into Review</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Share your drawing package, target quantity, or machining challenge and our team will review the best path forward.
              </p>
            </div>
            <Link to="/contact" className="cta-button mt-6 bg-white text-ink lg:mt-0">
              Contact E-CNC
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
