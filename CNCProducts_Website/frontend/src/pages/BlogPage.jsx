import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function BlogPage() {
  const [posts, setPosts] = useState(null);

  usePageMeta({
    title: 'Blog | E-CNC',
    description: 'Manufacturing insights and CNC milling articles from E-CNC.',
  });

  useEffect(() => {
    contentService.getBlog(0, 12).then((response) => setPosts(response.content)).catch(() => setPosts([]));
  }, []);

  if (!posts) {
    return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><LoadingState label="Loading blog posts" /></div>;
  }

  const [featured, ...restPosts] = posts;

  return (
    <div className="page-enter page-shell">
      <section className="section-reveal rounded-[2.6rem] border border-slate-200 bg-white p-7 shadow-card lg:p-10">
        <SectionHeading
          eyebrow="Journal"
          title="Operational insight for better CNC decisions."
          description="Editorial-format posts maintained in CMS and presented with a publishing-style layout."
        />

        {featured && (
          <Link to={`/blog/${featured.slug}`} className="lift-card mt-10 grid gap-7 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 lg:grid-cols-[1.1fr_0.9fr]">
            <img src={featured.coverImageUrl} alt={featured.title} className="h-full min-h-[300px] w-full object-cover" />
            <div className="p-7 lg:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">Featured Story</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink">{featured.title}</h2>
              <p className="mt-4 text-base leading-8 text-steel">{featured.excerpt}</p>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.15em] text-ink">Read full article</p>
            </div>
          </Link>
        )}
      </section>

      <div className="section-gap grid gap-6 lg:grid-cols-2">
        {restPosts.map((post, index) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="section-reveal lift-card group flex gap-4 rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-card"
            style={{ animationDelay: `${index * 45}ms` }}
          >
            <img src={post.coverImageUrl} alt={post.title} className="h-24 w-28 rounded-xl object-cover sm:h-28 sm:w-36" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ember">{post.categoryName} · #{index + 2}</p>
              <h3 className="mt-2 line-clamp-2 font-display text-xl font-semibold leading-tight text-ink">{post.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-steel">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
