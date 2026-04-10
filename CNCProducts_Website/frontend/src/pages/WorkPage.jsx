import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function WorkPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, page: null, portfolio: [] });

  usePageMeta({
    title: `${slug.replaceAll('-', ' ')} | E-CNC`,
    description: 'Work and portfolio detail rendered from E-CNC CMS content.',
    image: state.page?.heroImageUrl || state.portfolio[0]?.coverImageUrl,
    path: `/work/${slug}`,
  });

  useEffect(() => {
    async function loadData() {
      try {
        if (slug === 'portfolio') {
          const portfolio = await contentService.getPortfolio(0, 12);
          setState({ loading: false, page: null, portfolio: portfolio.content });
          return;
        }
        const page = await contentService.getPage(slug);
        setState({ loading: false, page, portfolio: [] });
      } catch (error) {
        setState({ loading: false, page: null, portfolio: [] });
      }
    }
    loadData();
  }, [slug]);

  if (state.loading) {
    return <div className="page-shell"><LoadingState label="Loading work page" /></div>;
  }

  if (slug === 'portfolio') {
    return (
      <div className="page-enter page-shell">
        <section className="section-reveal section-panel-dark overflow-hidden rounded-[2.5rem] p-7 text-white lg:p-10">
          <SectionHeading eyebrow="Our Work" title="Portfolio" description="Selected programs showing complex part requirements translated into stable machining outcomes." tone="light" containerClassName="max-w-4xl" />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {state.portfolio.map((item, index) => (
              <Link
                key={item.id}
                to={`/work/portfolio/${item.slug}`}
                className={`section-reveal lift-card overflow-hidden rounded-[1.8rem] border border-white/10 ${index === 0 ? 'lg:col-span-2' : ''}`}
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <div className={`grid ${index === 0 ? 'lg:grid-cols-[1.1fr_0.9fr]' : ''}`}>
                  <img src={item.coverImageUrl} alt={item.title} className={`w-full object-cover ${index === 0 ? 'h-full min-h-[280px]' : 'h-56'}`} />
                  <div className="bg-white/5 p-7">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">Program</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">{item.title}</h3>
                    <p className="mt-4 text-sm leading-7 text-slate-300">{item.solutionSummary}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-enter page-shell">
      {state.page ? (
        <section className="section-reveal section-panel grid gap-10 rounded-[2.5rem] p-7 lg:grid-cols-[1fr_0.8fr] lg:p-10">
          <div>
            <SectionHeading eyebrow="Our Work" title={state.page.title} description={state.page.metaDescription} containerClassName="max-w-4xl" />
            <div className="prose-content mt-8 text-steel">
              <p>{state.page.content}</p>
            </div>
            <div className="mt-8 inline-flex rounded-full border border-slate-300 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-steel">
              Execution quality in measurable outcomes
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50">
            <img src={state.page.heroImageUrl} alt={state.page.title} className="h-full min-h-80 w-full object-cover" />
          </div>
        </section>
      ) : (
        <p>Content not found.</p>
      )}
    </div>
  );
}
