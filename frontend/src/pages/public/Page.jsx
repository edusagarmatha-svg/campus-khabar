import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl, SITE_NAME } from '../../config/site';
import { getPublicPage } from '../../api/pages';
import TipTapRenderer from '../../components/public/TipTapRenderer';

export default function Page() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getPublicPage(slug);
        if (active) setPage(data);
      } catch (e) {
        if (active) setError(e.message || 'Page not found');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="container">
        <div className="page-center">Loading…</div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Page not found</h1>
          <p className="page-subtitle">The page you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <Seo
        title={`${page.title} — ${SITE_NAME}`}
        description={page.excerpt || undefined}
        url={absoluteUrl(`/pages/${page.slug}`)}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: page.title,
          description: page.excerpt || undefined,
          url: absoluteUrl(`/pages/${page.slug}`),
        }}
      />
      <article className="static-page">
        <header className="page-header">
          <h1>{page.title}</h1>
          {page.excerpt && <p className="page-subtitle">{page.excerpt}</p>}
        </header>
        <div className="prose-content">
          <TipTapRenderer content={page.content} />
        </div>
      </article>
    </div>
  );
}
