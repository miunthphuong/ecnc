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
  });

  if (item === null) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading portfolio item" /></div>;
  }

  if (item === false) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><p>Portfolio item not found.</p></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <SectionHeading eyebrow="Portfolio" title={item.title} description={item.challengeSummary} />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <div className="prose-content text-steel">
            <p>{item.description}</p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-[2rem] bg-white p-6 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Challenge</p>
              <p className="mt-4 text-sm leading-7 text-steel">{item.challengeSummary}</p>
            </div>
            <div className="rounded-[2rem] bg-white p-6 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Solution</p>
              <p className="mt-4 text-sm leading-7 text-steel">{item.solutionSummary}</p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {[item.coverImageUrl, ...(item.images || []).map((image) => image.imageUrl)].map((image, index) => (
            <img key={`${image}-${index}`} src={image} alt={item.title} className="rounded-[2rem] shadow-card" />
          ))}
        </div>
      </div>
    </div>
  );
}
