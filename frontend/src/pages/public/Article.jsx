import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl, SITE_NAME } from '../../config/site';
import { getPublicPost, listPublicPosts } from '../../api/posts';
import { listCategories } from '../../api/categories';
import {
  CATEGORY_NAMES,
  TYPE_TO_SLUG,
} from '../../components/public/editorial';
import NewsDetail from '../../components/public/article/NewsDetail';
import FeatureDetail from '../../components/public/article/FeatureDetail';
import NoticeDetail from '../../components/public/article/NoticeDetail';
import AnnouncementDetail from '../../components/public/article/AnnouncementDetail';

const DETAIL_VIEWS = {
  news: NewsDetail,
  article: FeatureDetail,
  notice: NoticeDetail,
  announcement: AnnouncementDetail,
};

export default function Article() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [category, setCategory] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      setPost(null);
      setRelated([]);
      try {
        const [data, cats] = await Promise.all([
          getPublicPost(slug),
          listCategories().catch(() => []),
        ]);
        if (!active) return;

        const slugFromType = TYPE_TO_SLUG[data.post_type] || 'news';
        let found = (Array.isArray(cats) ? cats : []).find((c) => c.id === data.category_id);
        if (!found) {
          found = (Array.isArray(cats) ? cats : []).find((c) => c.slug === slugFromType);
        }
        setPost(data);
        setCategory(
          found || {
            name: CATEGORY_NAMES[slugFromType] || 'Campus Kabar',
            slug: slugFromType,
          },
        );
      } catch (e) {
        if (!active) return;
        setError(e.message || 'Not found');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!post) return undefined;
    let active = true;
    const catSlug = TYPE_TO_SLUG[post.post_type] || 'news';
    (async () => {
      try {
        const res = await listPublicPosts({ category: catSlug, limit: 6 });
        let items = (res?.data || []).filter((p) => p.id !== post.id);
        if (items.length < 2) {
          const all = await listPublicPosts({ limit: 6 });
          const seen = new Set([post.id, ...items.map((p) => p.id)]);
          items = [...items, ...(all?.data || []).filter((p) => !seen.has(p.id))];
        }
        if (active) setRelated(items.slice(0, 3));
      } catch {
        if (active) setRelated([]);
      }
    })();
    return () => {
      active = false;
    };
  }, [post]);

  if (loading) {
    return (
      <div className="container cat-loading" role="status" aria-live="polite">
        <span className="cat-loading-bar" aria-hidden="true" />
        <p>Loading story…</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container detail-error">
        <Seo
          title="Story not found — Campus Kabar"
          description="The requested story could not be found."
          url={absoluteUrl(`/posts/${slug}`)}
          robots="noindex, follow"
        />
        <span className="detail-kicker">404</span>
        <h1>Story not found</h1>
        <p className="muted">
          {error || 'This story may have been moved or unpublished.'}
        </p>
        <div className="detail-error-actions">
          <Link to="/" className="cat-btn cat-btn--red">
            Back to home
          </Link>
          <Link to="/search" className="cat-btn cat-btn--ghost">
            Search the archive
          </Link>
        </div>
      </div>
    );
  }

  const articleUrl = absoluteUrl(`/posts/${post.slug}`);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': post.post_type === 'news' ? 'NewsArticle' : 'Article',
    headline: post.title,
    description: post.summary || undefined,
    image: post.cover_image?.file_url ? [post.cover_image.file_url] : undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || post.published_at || undefined,
    articleSection: category?.name || undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/icon-512.png'),
      },
    },
  };

  const Detail = DETAIL_VIEWS[post.post_type] || NewsDetail;

  return (
    <>
      <Seo
        title={`${post.title} — ${category?.name || 'Campus Kabar'}`}
        description={post.summary || ''}
        image={post.cover_image?.file_url || undefined}
        url={articleUrl}
        type="article"
        jsonLd={articleJsonLd}
      />
      <Detail post={post} category={category} related={related} />
    </>
  );
}
