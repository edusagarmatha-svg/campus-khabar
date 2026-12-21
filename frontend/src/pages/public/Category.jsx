import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPosts } from '../../api/posts';
import { listCategories } from '../../api/categories';
import NewsCategory from '../../components/public/category/NewsCategory';
import ArticlesCategory from '../../components/public/category/ArticlesCategory';
import NoticesCategory from '../../components/public/category/NoticesCategory';
import AnnouncementsCategory from '../../components/public/category/AnnouncementsCategory';
import DefaultCategory from '../../components/public/category/DefaultCategory';

const VIEWS = {
  news: NewsCategory,
  articles: ArticlesCategory,
  notices: NoticesCategory,
  announcements: AnnouncementsCategory,
};

const LIMIT = 12;

export default function Category() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pager, setPager] = useState({ slug, page: 1 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const page = pager.slug === slug ? pager.page : 1;
  const setPage = (next) => setPager({ slug, page: next });

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [cats, res] = await Promise.all([
          listCategories().catch(() => []),
          listPublicPosts({ category: slug, page, limit: LIMIT }),
        ]);
        if (!active) return;
        const found = (Array.isArray(cats) ? cats : []).find((c) => c.slug === slug);
        setCategory(found || { name: slug, slug });
        setPosts(res?.data || []);
        setTotal(res?.pagination?.total ?? (res?.data || []).length);
      } catch {
        if (!active) return;
        setCategory({ name: slug, slug });
        setPosts([]);
        setTotal(0);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, page]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const View = VIEWS[slug] || DefaultCategory;

  const changePage = (next) => {
    setPage(next);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const name = category?.name || slug;

  return (
    <>
      <Seo
        title={`${name} — Campus Kabar`}
        description={
          category?.description
            ? category.description
            : `Read the latest ${name} from Campus Kabar.`
        }
        url={absoluteUrl(`/category/${slug}`)}
      />

      {loading ? (
        <div className="container cat-loading" role="status" aria-live="polite">
          <span className="cat-loading-bar" aria-hidden="true" />
          <p>Loading {name}…</p>
        </div>
      ) : (
        <View
          slug={slug}
          category={category}
          posts={posts}
          total={total}
          page={page}
          totalPages={totalPages}
          onPageChange={changePage}
        />
      )}
    </>
  );
}
