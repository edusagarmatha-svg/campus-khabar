import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPosts, getPublicPostFacets } from '../../api/posts';
import { listCategories } from '../../api/categories';
import { useAuth } from '../../auth/AuthContext';
import PreviewGate from '../../components/public/PreviewGate';
import LocationFilter from '../../components/public/category/LocationFilter';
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

const LOCATION_SLUGS = ['news', 'articles', 'notices', 'announcements'];
const PREVIEW_NOUNS = {
  news: 'stories',
  articles: 'articles',
  notices: 'notices',
  announcements: 'announcements',
};
const PREVIEW_TITLES = {
  news: 'Login to see latest stories',
  articles: 'Login to see latest articles',
  notices: 'Login to see latest notices',
  announcements: 'Login to see latest announcements',
};
const LIMIT = 12;

export default function Category() {
  const { slug } = useParams();
  const { user } = useAuth();
  const isGuest = !user;
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pager, setPager] = useState({ slug, page: 1 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [newsQ, setNewsQ] = useState('');
  const [newsScope, setNewsScope] = useState('news');
  const [catCounts, setCatCounts] = useState({});
  const [loc, setLoc] = useState({ slug, district: '', place: '' });
  const [facets, setFacets] = useState({ districts: [], places: [] });
  const page = pager.slug === slug ? pager.page : 1;
  const setPage = (next) => setPager({ slug, page: next });
  const isNews = slug === 'news';
  const district = loc.slug === slug ? loc.district : '';
  const place = loc.slug === slug ? loc.place : '';
  const locationActive = Boolean(district || place);
  const scopeCategory = isNews ? (newsScope === 'all' ? undefined : newsScope) : slug;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getPublicPostFacets({ category: scopeCategory });
        if (!active) return;
        setFacets({
          districts: res?.districts || [],
          places: res?.places || [],
        });
      } catch {
        if (active) setFacets({ districts: [], places: [] });
      }
    })();
    return () => {
      active = false;
    };
  }, [scopeCategory]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [cats, res] = await Promise.all([
          listCategories().catch(() => []),
          listPublicPosts({
            category: scopeCategory,
            q: isNews && newsQ.trim() ? newsQ.trim() : undefined,
            district: district || undefined,
            place: place || undefined,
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
  }, [slug, page, isNews, newsQ, scopeCategory, district, place]);

  const changeNewsFilters = ({ q, scope }) => {
    setNewsQ(q);
    setNewsScope(scope);
    setPager({ slug, page: 1 });
  };

  const changeLocation = (next) => {
    setLoc({ slug, district: next.district || '', place: next.place || '' });
    setPager({ slug, page: 1 });
  };

  const clearLocation = () => changeLocation({ district: '', place: '' });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const View = VIEWS[slug] || DefaultCategory;
  const showLocation = LOCATION_SLUGS.includes(slug);

  const changePage = (next) => {
    setPage(next);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const name = category?.name || slug;
  const previewNoun = PREVIEW_NOUNS[slug] || 'posts';
  const previewGate =
    isGuest && total > posts.length ? (
      <PreviewGate
        title={PREVIEW_TITLES[slug] || `Login to see latest ${previewNoun}`}
        copy={`Guests see only a short preview. Login to read every ${previewNoun} in full.`}
      />
    ) : null;
  const locationBar = showLocation ? (
    <LocationFilter
      districts={facets.districts}
      places={facets.places}
      district={district}
      place={place}
      onChange={changeLocation}
    />
  ) : null;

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
          locationBar={locationBar}
          locationActive={locationActive}
          onClearLocation={clearLocation}
          isGuest={isGuest}
          previewGate={previewGate}
          revealKey={`${slug}|${page}|${district}|${place}|${posts.map((p) => p.id).join('_')}`}
        />
      )}
    </>
  );
}
