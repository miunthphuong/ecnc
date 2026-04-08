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
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading work page" /></div>;
  }

  if (slug === 'portfolio') {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <SectionHeading eyebrow="Our Work" title="Portfolio" description="Selected programs showing complex part requirements translated into stable machining outcomes." />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {state.portfolio.map((item) => (
            <Link key={item.id} to={`/work/portfolio/${item.slug}`} className="overflow-hidden rounded-[2rem] bg-white shadow-card">
              <img src={item.coverImageUrl} alt={item.title} className="h-64 w-full object-cover" />
              <div className="p-7">
                <h3 className="font-display text-2xl font-semibold">{item.title}</h3>
                <p className="mt-4 text-sm leading-7 text-steel">{item.solutionSummary}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      {state.page ? (
        <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <SectionHeading eyebrow="Our Work" title={state.page.title} description={state.page.metaDescription} />
            <div className="prose-content mt-8 text-steel">
              <p>{state.page.content}</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-card">
            <img src={state.page.heroImageUrl} alt={state.page.title} className="h-full min-h-80 w-full object-cover" />
          </div>
        </div>
      ) : (
        <p>Content not found.</p>
      )}
    </div>
  );
}
