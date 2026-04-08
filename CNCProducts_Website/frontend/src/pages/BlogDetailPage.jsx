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
    <article className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{post.categoryName}</p>
      <SectionHeading title={post.title} description={post.excerpt} />
      <img src={post.coverImageUrl} alt={post.title} className="mt-8 rounded-[2rem] shadow-card" />
      <div className="prose-content mt-10 rounded-[2rem] bg-white p-8 text-steel shadow-card">
        <p>{post.content}</p>
      </div>
    </article>
  );
}
