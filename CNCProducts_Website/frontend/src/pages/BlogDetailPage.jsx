import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import SectionHeading from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { contentService } from '../services/contentService';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);

  useEffect(() => {
    contentService.getBlogPost(slug).then(setPost).catch(() => setPost(false));
  }, [slug]);

  usePageMeta({
    title: post ? `${post.title} | E-CNC` : 'Blog Post | E-CNC',
    description: post?.metaDescription || 'Blog post detail page for E-CNC.',
  });

  if (post === null) {
    return <div className="mx-auto max-w-4xl px-6 py-16"><LoadingState label="Loading article" /></div>;
  }

  if (post === false) {
    return <div className="mx-auto max-w-4xl px-6 py-16"><p>Blog post not found.</p></div>;
  }

  return (
    <article className="mx-auto max-w-5xl px-6 py-16">
      <header className="rounded-[2.5rem] border border-slate-200 bg-white p-7 shadow-card lg:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ember">{post.categoryName}</span>
          <span className="rounded-full border border-slate-300 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Manufacturing Journal</span>
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">{post.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-steel">{post.excerpt}</p>
      </header>

      <div className="mt-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 shadow-card">
        <img src={post.coverImageUrl} alt={post.title} className="h-full min-h-[320px] w-full object-cover" />
      </div>

      <div className="prose-content mt-10 rounded-[2rem] border border-slate-200 bg-white p-8 text-steel shadow-card lg:p-10">
        <p>{post.content}</p>
      </div>
    </article>
  );
}
