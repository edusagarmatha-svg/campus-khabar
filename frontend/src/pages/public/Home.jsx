import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import HeroSlider from '../../components/public/HeroSlider';
import { absoluteUrl } from '../../config/site';
import { listPublicPosts } from '../../api/posts';
import { listCategories } from '../../api/categories';
import { listPublicPrograms } from '../../api/programs';
import { useAuth } from '../../auth/AuthContext';

const FALLBACK_COVER = '/covers/hero-fallback.svg';

const CATEGORY_COVERS = {
  news: '/img/home/cat-news.jpg',
  articles: '/img/home/cat-articles.jpg',
  notices: '/img/home/cat-notices.jpg',
  announcements: '/img/home/cat-announcements.jpg',
};

const FRESH_TILES = [
  {
    image: '/img/home/fresh-campus.jpg',
    tag: 'Student life',
    title: 'Between classes, out on campus',
    to: '/category/news',
    className: 'home-fresh-tile--tall',
  },
  {
    image: '/img/home/fresh-lecture.jpg',
    tag: 'Classrooms',
    title: 'Lecture halls, full and buzzing',
    to: '/programs',
    className: '',
  },
  {
    image: '/img/home/fresh-graduation.jpg',
    tag: 'Milestones',
    title: 'Graduation day, caps in the air',
    to: '/category/news',
    className: '',
  },
  {
    image: '/img/home/fresh-library.jpg',
    tag: 'Library & study',
    title: 'Quiet corners for deep work',
    to: '/category/articles',
    className: 'home-fresh-tile--wide',
  },
];

const QUICK_LINKS = [
  { label: 'Latest news', to: '/category/news' },
  { label: 'Articles & stories', to: '/category/articles' },
  { label: 'Official notices', to: '/category/notices' },
  { label: 'Announcements', to: '/category/announcements' },
  { label: 'Programs & syllabi', to: '/programs' },
];

const FAQS = [
  {
    q: 'Where do I find official notices?',
    a: 'Open Notices or Announcements from the top navigation. Every circular is listed newest first, with the date it was published.',
  },
  {
    q: 'How do I download a syllabus?',
    a: 'Go to Programs, choose your program, and open its page to see every syllabus PDF available for download.',
  },
  {
    q: 'Can I search older stories?',
    a: 'Yes. Use Search in the header to look across every published story, notice and announcement.',
  },
  {
    q: 'How do I share a story with the desk?',
    a: 'Staff members login and open the admin console to publish news, articles, notices and announcements.',
  },
];

const TYPE_TO_SLUG = {
  news: 'news',
  article: 'articles',
  notice: 'notices',
  announcement: 'announcements',
};

const SLUG_TO_TYPE = {
  news: 'news',
  articles: 'article',
  notices: 'notice',
  announcements: 'announcement',
};

function formatDate(value, options) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString('en-GB', options || { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

function isFresh(value) {
  if (!value) return false;
  const t = new Date(value).getTime();
  return !Number.isNaN(t) && Date.now() - t < 7 * 24 * 60 * 60 * 1000;
}

function ArrowRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default function Home() {
  const { user } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'editor';
  const [posts, setPosts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [programInfo, setProgramInfo] = useState({ total: 0, syllabusTotal: 0, preview: false });
  const [loading, setLoading] = useState(true);
  const rootRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [latestRes, featuredRes, cats, programData] = await Promise.all([
          listPublicPosts({ limit: 50 }),
          listPublicPosts({ featured: 'true', limit: 4, sort: 'featured' }).catch(() => ({ data: [] })),
          listCategories().catch(() => []),
          listPublicPrograms().catch(() => null),
        ]);
        if (!active) return;
        setPosts(latestRes?.data || []);
        setFeatured((featuredRes?.data || []).filter((p) => p.is_featured));
        setCategories(
          (Array.isArray(cats) ? cats : [])
            .filter((c) => c.is_active !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
        );
        const programList = Array.isArray(programData?.programs) ? programData.programs : [];
        setPrograms(programList);
        setProgramInfo({
          total: Number.isFinite(programData?.total) ? programData.total : programList.length,
          syllabusTotal: Number.isFinite(programData?.syllabusTotal)
            ? programData.syllabusTotal
            : 0,
          preview: Boolean(programData?.preview),
        });
      } catch (e) {
        console.error(e);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return undefined;
    const nodes = rootRef.current?.querySelectorAll('[data-reveal]');
    if (!nodes || nodes.length === 0) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [loading]);

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const catBySlug = useMemo(() => new Map(categories.map((c) => [c.slug, c])), [categories]);

  const categoryOf = useCallback(
    (post) => {
      const direct = catById.get(post.category_id);
      if (direct) return direct;
      return catBySlug.get(TYPE_TO_SLUG[post.post_type]) || null;
    },
    [catById, catBySlug],
  );

  const kickerOf = useCallback(
    (post) => {
      const cat = categoryOf(post);
      if (cat) return cat.name;
      if (!post.post_type) return 'Story';
      return post.post_type.charAt(0).toUpperCase() + post.post_type.slice(1);
    },
    [categoryOf],
  );

  const coverOf = useCallback(
    (post) => {
      if (post?.cover_image?.file_url) return post.cover_image.file_url;
      const cat = categoryOf(post);
      return CATEGORY_COVERS[cat?.slug] || FALLBACK_COVER;
    },
    [categoryOf],
  );

  const { heroSlides, latestLead, latestRows, categoryCounts, noticePosts, announcementPosts } = useMemo(() => {
    const seen = new Set();
    const heroPosts = [];
    for (const p of [...featured, ...posts]) {
      if (!seen.has(p.id) && heroPosts.length < 4) {
        seen.add(p.id);
        heroPosts.push(p);
      }
    }

    const counts = {};
    posts.forEach((p) => {
      const cat = categoryOf(p);
      if (cat) counts[cat.id] = (counts[cat.id] || 0) + 1;
    });

    const inCategory = (slug) => {
      const cat = catBySlug.get(slug);
      const type = SLUG_TO_TYPE[slug];
      return posts
        .filter((p) => (cat ? p.category_id === cat.id : p.post_type === type))
        .slice(0, 4);
    };

    return {
      heroSlides: heroPosts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        image: coverOf(p),
        kicker: kickerOf(p),
        dateLabel: formatDate(p.published_at, { day: 'numeric', month: 'long', year: 'numeric' }),
      })),
      latestLead: posts[0] || null,
      latestRows: posts.slice(1, 5),
      categoryCounts: counts,
      noticePosts: inCategory('notices'),
      announcementPosts: inCategory('announcements'),
    };
  }, [posts, featured, catBySlug, categoryOf, kickerOf, coverOf]);

  const sortedPrograms = useMemo(
    () =>
      [...programs].sort(
        (a, b) =>
          (b.syllabus_count || 0) - (a.syllabus_count || 0) ||
          (a.sort_order || 0) - (b.sort_order || 0),
      ),
    [programs],
  );
  const stripPrograms = sortedPrograms.slice(0, 4);
  const programTotal = programInfo.total || programs.length;
  const totalSyllabi =
    programInfo.syllabusTotal || programs.reduce((sum, p) => sum + (p.syllabus_count || 0), 0);
  const levelSummary = useMemo(() => {
    const counts = new Map();
    programs.forEach((p) => {
      const key = p.level || 'Other';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const order = ['bachelor', 'master', 'mphil', 'pgd', 'phd'];
    return [...counts.entries()].sort((a, b) => {
      const ai = order.findIndex((o) => a[0].toLowerCase().startsWith(o));
      const bi = order.findIndex((o) => b[0].toLowerCase().startsWith(o));
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || b[1] - a[1];
    });
  }, [programs]);

  if (loading) {
    return (
      <div className="container page-center">
        <p>Loading…</p>
      </div>
    );
  }

  const noticeCards = [
    { slug: 'notices', label: 'Notices', items: noticePosts },
    { slug: 'announcements', label: 'Announcements', items: announcementPosts },
  ].filter(({ slug }) => catBySlug.has(slug) || categories.length === 0);

  return (
    <div className="home" ref={rootRef}>
      <Seo
        title="Campus Kabar — Latest news and stories"
        description="Campus Kabar brings you the latest news, articles, notices and announcements."
        url={absoluteUrl('/')}
      />

      {heroSlides.length > 0 ? (
        <HeroSlider slides={heroSlides} />
      ) : (
        <section className="home-hero">
          <div className="hero-fallback">
            <span className="hero-kicker">
              <span className="hero-kicker-dot" aria-hidden="true" />
              Campus Kabar
            </span>
            <h1>Academic news, updates &amp; information</h1>
            <p>Stories will appear here as soon as they are published.</p>
            <Link to="/programs" className="hero-cta">
              Browse programs <ArrowRight />
            </Link>
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="home-cats" aria-labelledby="categories-heading">
          <div className="container">
            <div className="home-cats-head" data-reveal>
              <div>
                <span className="home-eyebrow">Browse the site</span>
                <h2 id="categories-heading" className="home-title">
                  Explore by Category
                </h2>
              </div>
              <p className="home-cats-note">
                Campus news and updates, in-depth stories, official notices and
                time-sensitive announcements — pick a section to start reading.
              </p>
            </div>

            <div className="home-cat-grid">
              {categories.map((cat, i) => {
                const count = categoryCounts[cat.id] || 0;
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="home-cat-card"
                    data-reveal
                    style={{ '--reveal-delay': `${i * 70}ms` }}
                  >
                    <span className="home-cat-media">
                      <img
                        className="home-cat-img"
                        src={CATEGORY_COVERS[cat.slug] || FALLBACK_COVER}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="home-cat-index" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </span>
                    <span className="home-cat-body">
                      <span className="home-cat-name">{cat.name}</span>
                      {cat.description && <span className="home-cat-desc">{cat.description}</span>}
                      <span className="home-cat-foot">
                        <span className="home-cat-count">
                          {count} {count === 1 ? 'story' : 'stories'}
                        </span>
                        <span className="home-cat-go" aria-hidden="true">
                          <ArrowRight />
                        </span>
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {latestLead && (
        <section className="home-section home-latest" aria-labelledby="latest-heading">
          <div className="container">
            <div className="home-latest-head" data-reveal>
              <div>
                <span className="home-eyebrow">Top stories</span>
                <h2 id="latest-heading" className="home-title home-title--spaced">
                  Latest Stories
                </h2>
              </div>
              <Link to="/category/news" className="home-readmore">
                Show more <ArrowRight />
              </Link>
            </div>

            <div className="home-latest-grid">
              <article className="home-lead-card" data-reveal>
                <Link
                  to={`/posts/${latestLead.slug}`}
                  className="home-lead-media"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img
                    src={coverOf(latestLead)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="home-tag">{kickerOf(latestLead)}</span>
                </Link>
                <div className="home-lead-body">
                  <h3 className="home-lead-title">
                    <Link to={`/posts/${latestLead.slug}`}>{latestLead.title}</Link>
                  </h3>
                  {latestLead.summary && (
                    <p className="home-lead-summary">{latestLead.summary}</p>
                  )}
                  <div className="home-meta">
                    <time dateTime={latestLead.published_at}>
                      {formatDate(latestLead.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                    </time>
                    <Link to={`/posts/${latestLead.slug}`} className="home-readmore">
                      Read story <ArrowRight />
                    </Link>
                  </div>
                </div>
              </article>

              {latestRows.length > 0 && (
                <div className="home-latest-rows">
                  {latestRows.map((post, idx) => (
                    <article
                      key={post.id}
                      className="home-news-row"
                      data-reveal
                      style={{ '--reveal-delay': `${90 + idx * 70}ms` }}
                    >
                      <Link
                        to={`/posts/${post.slug}`}
                        className="home-news-thumb"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <img src={coverOf(post)} alt="" loading="lazy" decoding="async" />
                      </Link>
                      <div className="home-news-body">
                        <span className="home-news-kicker">{kickerOf(post)}</span>
                        <h3 className="home-news-title">
                          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <time className="home-news-date" dateTime={post.published_at}>
                          {formatDate(post.published_at)}
                        </time>
                      </div>
                      <span className="home-news-index" aria-hidden="true">
                        {String(idx + 2).padStart(2, '0')}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="home-section home-fresh" aria-labelledby="fresh-heading">
        <div className="container">
          <div className="home-fresh-head" data-reveal>
            <div>
              <span className="home-eyebrow">Campus life</span>
              <h2 id="fresh-heading" className="home-title">
                Fresh off the Campus
              </h2>
            </div>
            <p className="home-cats-note">
              A quick look at everyday campus life — classrooms, libraries,
              student gatherings and the milestones that mark the year.
            </p>
          </div>

          <div className="home-fresh-grid">
            {FRESH_TILES.map((tile, i) => (
              <Link
                key={tile.title}
                to={tile.to}
                className={`home-fresh-tile ${tile.className}`.trim()}
                data-reveal
                style={{ '--reveal-delay': `${i * 70}ms` }}
              >
                <img src={tile.image} alt="" loading="lazy" decoding="async" />
                <span className="home-fresh-shade" aria-hidden="true" />
                <span className="home-fresh-copy">
                  <span className="home-fresh-tag">{tile.tag}</span>
                  <span className="home-fresh-title">
                    {tile.title} <ArrowRight />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {noticeCards.length > 0 && (
        <section className="home-section home-notices" aria-labelledby="notices-heading">
          <div className="container">
            <div data-reveal>
              <span className="home-eyebrow">Official desk</span>
              <h2 id="notices-heading" className="home-title home-title--spaced">
                Notices &amp; Announcements
              </h2>
            </div>

            <div className="home-notices-grid">
              {noticeCards.map(({ slug, label, items }, colIdx) => {
                const cat = catBySlug.get(slug);
                return (
                  <div
                    key={slug}
                    className="home-notice-card"
                    data-reveal
                    style={{ '--reveal-delay': `${colIdx * 90}ms` }}
                  >
                    <div className="home-notice-head">
                      <div className="home-notice-title-wrap">
                        <span className="home-notice-icon" aria-hidden="true">
                          {slug === 'notices' ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 3v18M5 7h14M5 17h14M5 7l-2 5h4zM19 7l2 5h-4z" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" />
                              <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
                            </svg>
                          )}
                        </span>
                        <h3>{cat?.name || label}</h3>
                      </div>
                      {cat && (
                        <Link to={`/category/${cat.slug}`} className="home-notice-all">
                          View all <ArrowRight />
                        </Link>
                      )}
                    </div>

                    {items.length > 0 ? (
                      <ul className="home-notice-list">
                        {items.map((post) => (
                          <li key={post.id} className="home-notice-item">
                            <span className="home-notice-dot" aria-hidden="true" />
                            <div className="home-notice-text">
                              <Link to={`/posts/${post.slug}`} className="home-notice-link">
                                {post.title}
                              </Link>
                              <time className="home-notice-date" dateTime={post.published_at}>
                                {formatDate(post.published_at)}
                              </time>
                            </div>
                            {isFresh(post.published_at) && (
                              <span className="home-badge-new">New</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="home-notice-empty">
                        Nothing published here yet — check back soon.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="home-about" id="about" aria-labelledby="about-heading">
        <div className="container home-about-grid">
          <div className="home-about-copy" data-reveal>
            <span className="home-eyebrow">About Campus Kabar</span>
            <h2 id="about-heading" className="home-title">
              The campus, in one clear voice.
            </h2>
            <p className="home-about-lead">
              Campus Kabar is the digital newsroom for our campus community —
              reporting the stories that matter, publishing official notices,
              and keeping every program and syllabus within easy reach.
            </p>
            <p className="home-about-text">
              Everything lives in one place, arranged in four clear sections:
              news, articles, notices and announcements. Whether you are a
              student checking an update or a staff member sharing one, the
              desk is built to be read fast and trusted every day.
            </p>
            <ul className="home-about-points">
              <li>
                <span>01</span> Stories and student voices, reported
              </li>
              <li>
                <span>02</span> Official notices and announcements, verified
              </li>
              <li>
                <span>03</span> Programs and syllabi, organised
              </li>
            </ul>
            <div className="home-about-stats">
              <div>
                <strong>{categories.length}</strong>
                <span>Sections</span>
              </div>
              <div>
                <strong>{posts.length}</strong>
                <span>Published stories</span>
              </div>
              <div>
                <strong>{programTotal}</strong>
                <span>Programs</span>
              </div>
            </div>
          </div>

          <div className="home-about-visual" data-reveal style={{ '--reveal-delay': '120ms' }}>
            <div className="home-about-frame">
              <img
                className="home-about-art--main"
                src="/img/home/about-campus.jpg"
                alt="University campus building and grounds"
                loading="lazy"
                decoding="async"
              />
            </div>
            <img
              className="home-about-art--sub"
              src="/img/home/about-students.jpg"
              alt="Students studying together in the library"
              loading="lazy"
              decoding="async"
            />
            <div className="home-about-chip">
              <span className="home-about-chip-dot" aria-hidden="true" />
              <div>
                <strong>Campus Kabar</strong>
                <span>
                  {programTotal} programs · {totalSyllabi} syllabus PDFs
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {programs.length > 0 && (
        <section className="home-programs" aria-labelledby="programs-heading">
          <img
            className="home-programs-bg"
            src="/img/home/academics-bg.jpg"
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
          <div className="container home-programs-inner">
            <div className="home-programs-copy" data-reveal>
              <span className="home-programs-eyebrow">Academics</span>
              <h2 id="programs-heading">Programs &amp; Syllabi</h2>
              <p>
                Explore the full program catalog and download semester-wise syllabus
                PDFs — all in one place.
              </p>
              <div className="home-programs-stats">
                <div>
                  <strong>{programTotal}</strong>
                  <span>Programs</span>
                </div>
                <div>
                  <strong>{totalSyllabi}</strong>
                  <span>Syllabus PDFs</span>
                </div>
              </div>
              {levelSummary.length > 0 && (
                <div className="home-program-levels" aria-label="Programs by level">
                  {levelSummary.map(([level, count]) => (
                    <Link
                      key={level}
                      to="/programs"
                      className="home-program-level-chip"
                    >
                      <strong>{count}</strong> {level}
                    </Link>
                  ))}
                </div>
              )}
              <Link to="/programs" className="home-programs-cta">
                Browse all programs <ArrowRight />
              </Link>
            </div>

            <div className="home-programs-cards">
              {stripPrograms.map((program, i) => (
                <Link
                  key={program.id}
                  to={`/programs/${program.slug}`}
                  className="home-program-card"
                  data-reveal
                  style={{ '--reveal-delay': `${i * 70}ms` }}
                >
                  <span className="home-program-level">{program.level || 'Program'}</span>
                  <span className="home-program-name">{program.name}</span>
                  <span className="home-program-meta">
                    {program.syllabus_count > 0
                      ? `${program.syllabus_count} syllabus PDF${program.syllabus_count === 1 ? '' : 's'}`
                      : 'View program'}
                    <span className="home-program-arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="home-help" aria-labelledby="help-heading">
        <div className="container home-help-grid">
          <div className="home-help-copy" data-reveal>
            <span className="home-eyebrow">Read, find, follow</span>
            <h2 id="help-heading" className="home-title">
              Campus Kabar, answered.
            </h2>
            <p className="home-cats-note">
              Short answers to the questions readers ask most.
            </p>
            <div className="home-faq">
              {FAQS.map((item, i) => (
                <details
                  key={item.q}
                  className="home-faq-item"
                  open={i === 0}
                >
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="home-quick" data-reveal style={{ '--reveal-delay': '120ms' }}>
            <span className="home-quick-eyebrow">Quick links</span>
            <h3>Jump straight in</h3>
            <ul>
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
            <Link to="/search" className="home-quick-search">
              Search the archive <ArrowRight />
            </Link>
          </aside>
        </div>
      </section>

      <section className="home-cta" aria-labelledby="cta-heading">
        <div className="container">
          <div className="home-cta-card" data-reveal>
            <div className="home-cta-copy">
              <span className="home-cta-eyebrow">Campus Kabar community</span>
              <h2 id="cta-heading">Have something the campus should know?</h2>
              <p>
                Share a story, notice or announcement with the desk — or search
                the archive for everything we have published so far.
              </p>
            </div>
            <div className="home-cta-actions">
              {isStaff ? (
                <Link to="/admin" className="home-cta-primary">
                  Admin console <ArrowRight />
                </Link>
              ) : (
                <Link to="/search" className="home-cta-primary">
                  Search the archive <ArrowRight />
                </Link>
              )}
              <Link to="/programs" className="home-cta-secondary">
                Browse programs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
