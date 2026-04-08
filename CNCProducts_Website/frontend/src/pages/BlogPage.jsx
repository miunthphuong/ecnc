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

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <SectionHeading eyebrow="Blog" title="Operational insight for better CNC decisions." description="Article cards and detail pages are generated from backend content rather than static frontend data." />
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="overflow-hidden rounded-[2rem] bg-white shadow-card">
            <img src={post.coverImageUrl} alt={post.title} className="h-56 w-full object-cover" />
            <div className="p-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{post.categoryName}</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">{post.title}</h3>
              <p className="mt-4 text-sm leading-7 text-steel">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
