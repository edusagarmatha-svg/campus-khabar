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
  const [categories, setCategories] = useState([]);
  const [newsQ, setNewsQ] = useState('');
  const [newsScope, setNewsScope] = useState('news');
  const [catCounts, setCatCounts] = useState({});
  const page = pager.slug === slug ? pager.page : 1;
  const setPage = (next) => setPager({ slug, page: next });
  const isNews = slug === 'news';

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [cats, res] = await Promise.all([
          listCategories().catch(() => []),
          listPublicPosts({
            category: isNews
              ? newsScope === 'all'
                ? undefined
                : newsScope
              : slug,
            q: isNews && newsQ.trim() ? newsQ.trim() : undefined,
            page,
            limit: LIMIT,
          }),
        ]);
        if (!active) return;
        const catList = Array.isArray(cats) ? cats : [];
        setCategories(catList);
        const found = catList.find((c) => c.slug === slug);
        setCategory(found || { name: slug, slug });
        setPosts(res?.data || []);
        setTotal(res?.pagination?.total ?? (res?.data || []).length);
        if (isNews && catList.length) {
          const counts = await Promise.all(
            catList.map((c) =>
              listPublicPosts({ category: c.slug, limit: 1 })
                .then((r) => [c.slug, r?.pagination?.total ?? 0])
                .catch(() => [c.slug, 0]),
            ),
          );
          if (active) setCatCounts(Object.fromEntries(counts));
        }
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
  }, [slug, page, isNews, newsQ, newsScope]);

  const changeNewsFilters = ({ q, scope }) => {
    setNewsQ(q);
    setNewsScope(scope);
    setPager({ slug, page: 1 });
  };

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
          categories={categories}
          catCounts={catCounts}
          newsFilters={{ q: newsQ, scope: newsScope }}
          onNewsFiltersChange={changeNewsFilters}
        />
      )}
    </>
  );
}
