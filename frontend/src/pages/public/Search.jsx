import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPosts, getPublicPostFacets } from '../../api/posts';
import { listCategories } from '../../api/categories';
import LocationFilter from '../../components/public/category/LocationFilter';
import PreviewGate from '../../components/public/PreviewGate';
import { useAuth } from '../../auth/AuthContext';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CATEGORY_NAMES,
  CategoryPagination,
  TYPE_TO_SLUG,
  dateParts,
  postCover,
  postLocation,
  readingTime,
} from '../../components/public/editorial';
import useReveal from '../../hooks/useReveal';

const LIMIT = 12;
const SUGGESTIONS = ['semester', 'scholarship', 'examination', 'registration', 'timetable', 'placement'];

const SECTION_COPY = {
  news: 'Campus reporting, student life and updates from across the college.',
  articles: 'Long reads, essays and student voices from the campus desk.',
  notices: 'Official circulars from the campus office, newest first.',
  announcements: 'Events, deadlines and opportunities for students and staff.',
};

const PROGRAMS_CARD = {
  name: 'Programs & Syllabi',
  copy: 'Browse every programme and download semester-wise syllabus PDFs.',
  image: '/img/home/academics-bg.jpg',
  to: '/programs',
};

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function Search() {
  const { user } = useAuth();
  const isGuest = !user;
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();
  const section = searchParams.get('section') || 'all';
  const district = (searchParams.get('district') || '').trim();
  const place = (searchParams.get('place') || '').trim();
  const [draft, setDraft] = useState({ q, value: q });
  const [categories, setCategories] = useState([]);
  const [facets, setFacets] = useState({ districts: [], places: [] });
  const [posts, setPosts] = useState([]);
  const pagerKey = `${q}|${section}|${district}|${place}`;
  const [pager, setPager] = useState({ key: pagerKey, page: 1 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const input = draft.q === q ? draft.value : q;
  const setInput = (value) => setDraft({ q, value });
  const page = pager.key === pagerKey ? pager.page : 1;
  const setPage = (next) => setPager({ key: pagerKey, page: next });
  const ref = useReveal(`search-${pagerKey}-${page}-${posts.length}`);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cats = await listCategories();
        if (active) {
          setCategories(
            Array.isArray(cats)
              ? cats
                  .filter((c) => c.is_active !== false)
                  .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
              : [],
          );
        }
      } catch {
        if (active) setCategories([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getPublicPostFacets({});
        if (active) {
          setFacets({
            districts: res?.districts || [],
            places: res?.places || [],
          });
        }
      } catch {
        if (active) setFacets({ districts: [], places: [] });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!q) return undefined;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await listPublicPosts({
          q,
          page,
          limit: LIMIT,
          category: section !== 'all' ? section : undefined,
          district: district || undefined,
          place: place || undefined,
        });
        if (!active) return;
        setPosts(res.data || []);
        setTotal(res.pagination ? res.pagination.total : (res.data || []).length);
      } catch {
        if (!active) return;
        setPosts([]);
        setTotal(0);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [q, page, section, district, place]);

  const catBySlug = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, c])),
    [categories],
  );
  const catById = useMemo(
    () => Object.fromEntries(categories.map((c) => [String(c.id), c])),
    [categories],
  );

  const tabs = useMemo(() => {
    const base = categories.length
      ? categories.map((c) => ({ slug: c.slug, name: c.name }))
      : Object.entries(CATEGORY_NAMES).map(([slug, name]) => ({ slug, name }));
    return base;
  }, [categories]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  function runSearch(value) {
    const trimmed = value.trim();
    setInput(trimmed);
    setSearchParams(trimmed ? { q: trimmed } : {});
  }

  function handleSubmit(e) {
    e.preventDefault();
    runSearch(input);
  }

  function handleSection(next) {
    const params = {};
    if (q) params.q = q;
    if (next !== 'all') params.section = next;
    if (district) params.district = district;
    if (place) params.place = place;
    setSearchParams(params);
  }

  function handleLocation(next) {
    const params = {};
    if (q) params.q = q;
    if (section !== 'all') params.section = section;
    if (next.district) params.district = next.district;
    if (next.place) params.place = next.place;
    setSearchParams(params);
  }

  function changePage(next) {
    setPage(next);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  return (
    <div className="cat-search" ref={ref}>
      <Seo
        title={q ? `Search: ${q} — Campus Kabar` : 'Search — Campus Kabar'}
        description={
          q
            ? `Search results for “${q}” across Campus Kabar news, articles, notices and announcements.`
            : 'Search Campus Kabar news, articles, notices and announcements.'
        }
        url={absoluteUrl('/search')}
        robots="noindex, follow"
      />

      <header className="cat-search-mast">
        <div className="container cat-search-mast-inner">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} tone="dark" />
          <span className="cat-search-kicker">Campus Kabar · The archive</span>
          <h1>Search the archive</h1>
          <p className="cat-search-sub">
            Find news, articles, notices and announcements published across Campus Kabar.
          </p>
          <form className="cat-search-bar" onSubmit={handleSubmit} role="search">
            <SearchIcon />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search by keyword — try “semester” or “scholarship”…"
              aria-label="Search Campus Kabar"
            />
            <button type="submit">Search</button>
          </form>
          <div className="cat-search-suggest">
            <span>Try</span>
            {SUGGESTIONS.map((word) => (
              <button key={word} type="button" onClick={() => runSearch(word)}>
                {word}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="container cat-search-body">
        {!q ? (
          <section className="cat-search-browse" aria-labelledby="search-browse-heading" data-reveal>
            <div className="cat-search-browse-head">
              <span className="cat-overline">Browse</span>
              <h2 id="search-browse-heading">Where to look</h2>
              <p>Pick a section of the site, or type a keyword above.</p>
            </div>
            <div className="cat-search-sections">
              {tabs.map((cat, i) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="cat-search-section"
                  data-reveal
                  style={{ '--reveal-delay': `${Math.min(i, 5) * 50}ms` }}
                >
                  <span className="cat-search-section-media">
                    <img
                      src={CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES.news}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="cat-search-section-body">
                    <span className="cat-search-section-name">{cat.name}</span>
                    <span className="cat-search-section-copy">
                      {SECTION_COPY[cat.slug] || `Read the latest ${cat.name} from Campus Kabar.`}
                    </span>
                    <span className="cat-search-section-cta">
                      Open {cat.name} <ArrowRight size={13} />
                    </span>
                  </span>
                </Link>
              ))}
              <Link
                to={PROGRAMS_CARD.to}
                className="cat-search-section"
                data-reveal
                style={{ '--reveal-delay': '200ms' }}
              >
                <span className="cat-search-section-media">
                  <img src={PROGRAMS_CARD.image} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="cat-search-section-body">
                  <span className="cat-search-section-name">{PROGRAMS_CARD.name}</span>
                  <span className="cat-search-section-copy">{PROGRAMS_CARD.copy}</span>
                  <span className="cat-search-section-cta">
                    Browse programmes <ArrowRight size={13} />
                  </span>
                </span>
              </Link>
            </div>
          </section>
        ) : (
          <>
            <LocationFilter
              districts={facets.districts}
              places={facets.places}
              district={district}
              place={place}
              onChange={handleLocation}
            />
            <div className="cat-search-results-head" data-reveal>
              <div className="cat-search-results-title">
                <span className="cat-overline">Search results</span>
                <h2>
                  {loading
                    ? 'Searching the archive…'
                    : `${total} ${total === 1 ? 'result' : 'results'} for `}
                  {!loading && <em>“{q}”</em>}
                </h2>
              </div>
              <div className="cat-search-tabs" role="group" aria-label="Filter results by section">
                <button
                  type="button"
                  className={section === 'all' ? 'is-active' : ''}
                  aria-pressed={section === 'all'}
                  onClick={() => handleSection('all')}
                >
                  All
                </button>
                {tabs.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    className={section === cat.slug ? 'is-active' : ''}
                    aria-pressed={section === cat.slug}
                    onClick={() => handleSection(cat.slug)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="cat-search-status" role="status" aria-live="polite">
                <span className="cat-search-pulse" aria-hidden="true" />
                <p>Searching for “{q}”…</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="cat-search-empty" role="status">
                <span className="cat-overline">Nothing matched</span>
                <h3>No results for “{q}”</h3>
                <p>
                  {section !== 'all'
                    ? `No ${catBySlug[section]?.name || section} match this keyword. Try all sections, a shorter word, or a different spelling.`
                    : 'Check the spelling or try a shorter keyword. You can also browse a section instead.'}
                </p>
                <div className="cat-search-empty-actions">
                  {section !== 'all' && (
                    <button type="button" className="cat-btn cat-btn--red" onClick={() => handleSection('all')}>
                      Search all sections
                    </button>
                  )}
                  <Link to="/category/notices" className="cat-btn cat-btn--ghost">
                    Notices
                  </Link>
                  <Link to="/category/announcements" className="cat-btn cat-btn--ghost">
                    Announcements
                  </Link>
                  <Link to="/programs" className="cat-btn cat-btn--ghost">
                    Programs &amp; syllabi
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <ol className="cat-search-list">
                  {posts.map((post, i) => {
                    const d = dateParts(post.published_at);
                    const sectionSlug =
                      catById[String(post.category_id)]?.slug || TYPE_TO_SLUG[post.post_type] || 'news';
                    const sectionName =
                      catById[String(post.category_id)]?.name ||
                      CATEGORY_NAMES[sectionSlug] ||
                      'Campus Kabar';
                    return (
                      <li
                        key={post.id}
                        data-reveal
                        style={{ '--reveal-delay': `${Math.min(i, 6) * 40}ms` }}
                      >
                        <Link to={`/posts/${post.slug}`} className="cat-search-row">
                          <span className="cat-search-date">
                            <strong>{d.day}</strong>
                            <span>
                              {d.month} {d.year}
                            </span>
                          </span>
                          <span className="cat-search-thumb" aria-hidden="true">
                            <img
                              src={postCover(post, sectionSlug)}
                              alt=""
                              loading={i < 2 ? 'eager' : 'lazy'}
                              decoding="async"
                            />
                          </span>
                          <span className="cat-search-copy">
                            <span className="cat-search-meta">
                              <span className="cat-search-tag">{sectionName}</span>
                              <span>{readingTime(post.content)}</span>
                              {postLocation(post) && (
                                <span className="post-loc">{postLocation(post)}</span>
                              )}
                            </span>
                            <span className="cat-search-title">{post.title}</span>
                            {post.summary && (
                              <span className="cat-search-summary">{post.summary}</span>
                            )}
                          </span>
                          <span className="cat-search-go" aria-hidden="true">
                            <ArrowRight size={15} />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>

                {isGuest ? (
                  total > posts.length ? (
                    <PreviewGate
                      title="Login to see all search results"
                      copy="Guests see only the first few results. Login to search and open the full archive."
                    />
                  ) : null
                ) : (
                  <CategoryPagination
                    page={page}
                    totalPages={totalPages}
                    onChange={changePage}
                    className="cat-search-pagination"
                  />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
