import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function PortfolioDetailPage() {
  const { portfolioSlug } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    contentService.getPortfolioItem(portfolioSlug).then(setItem).catch(() => setItem(false));
  }, [portfolioSlug]);

  usePageMeta({
    title: item ? `${item.title} | E-CNC` : 'Portfolio | E-CNC',
    description: item?.metaDescription || 'Portfolio detail page for E-CNC.',
    image: item?.coverImageUrl,
    path: `/work/portfolio/${portfolioSlug}`,
    type: 'article',
  });

  if (item === null) {
    return <div className="page-shell"><LoadingState label="Loading portfolio item" /></div>;
  }

  if (item === false) {
    return <div className="page-shell"><p>Portfolio item not found.</p></div>;
  }

  return (
    <div className="page-enter page-shell">
      <section className="section-reveal section-panel rounded-[2.5rem] p-7 lg:p-10">
        <SectionHeading eyebrow="Portfolio" title={item.title} description={item.challengeSummary} containerClassName="max-w-4xl" />

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Project Type</p>
            <p className="mt-2 text-sm text-steel">Precision CNC milling</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Output</p>
            <p className="mt-2 text-sm text-steel">Production-ready machining workflow</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">Focus</p>
            <p className="mt-2 text-sm text-steel">Repeatability and tolerance control</p>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <div className="prose-content text-steel">
              <p>{item.description}</p>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="lift-card rounded-[1.6rem] grid-card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Challenge</p>
                <p className="mt-4 text-sm leading-7 text-steel">{item.challengeSummary}</p>
              </div>
              <div className="lift-card rounded-[1.6rem] grid-card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Solution</p>
                <p className="mt-4 text-sm leading-7 text-steel">{item.solutionSummary}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {[item.coverImageUrl, ...(item.images || []).map((image) => image.imageUrl)].map((image, index) => (
              <div key={`${image}-${index}`} className="lift-card overflow-hidden rounded-[1.6rem] border border-slate-200 bg-slate-50">
                <img src={image} alt={item.title} className="h-56 w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
