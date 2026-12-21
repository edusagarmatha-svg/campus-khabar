import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { listCategories } from "../../api/categories";
import { listPublicPosts } from "../../api/posts";
import StructuredData from "./StructuredData";
import { SITE_NAME, SITE_URL } from "../../config/site";

const ORGANIZATION_SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/icon-512.png`,
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  },
];

function todayLabel() {
  try {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'Asia/Kathmandu',
    });
  } catch {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function StaffIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H3" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

export default function PublicLayout() {
  const [categories, setCategories] = useState([]);
  const [tickerPost, setTickerPost] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    (async () => {
      try {
        const cats = await listCategories();
        setCategories(
          Array.isArray(cats)
            ? cats
                .filter((c) => c.is_active !== false)
                .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            : [],
        );
      } catch {
        setCategories([]);
      }
    })();
    (async () => {
      try {
        const res = await listPublicPosts({ limit: 1 });
        setTickerPost((res?.data || [])[0] || null);
      } catch {
        setTickerPost(null);
      }
    })();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onDocClick = (e) => {
      if (!e.target.closest('.site-header')) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick);
    };
  }, [menuOpen]);

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  const tickerLabel = tickerPost
    ? tickerPost.title
    : 'Campus news, updates and information — all in one place';
  const tickerHref = tickerPost ? `/posts/${tickerPost.slug}` : '/search';

  return (
    <div className="public-shell">
      <StructuredData id="organization-structured-data" data={ORGANIZATION_SCHEMA} />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="top-bar">
        <div className="container top-bar-inner">
          <span className="top-bar-date">
            <CalendarIcon />
            {todayLabel()}
          </span>

          {tickerPost ? (
            <div className="top-bar-ticker">
              <span className="top-bar-pill">Latest</span>
              <Link to={tickerHref} className="top-bar-ticker-link">
                {tickerLabel}
              </Link>
            </div>
          ) : (
            <p className="top-bar-ticker-text">{tickerLabel}</p>
          )}

          <nav className="top-bar-links" aria-label="Quick links">
            <Link to="/category/notices">Notices</Link>
            <Link to="/category/announcements">Announcements</Link>
            <Link to="/programs">Syllabus</Link>
          </nav>
        </div>
      </div>

      <header
        className={`site-header${scrolled ? ' is-scrolled' : ''}`}
        onClick={(e) => {
          if (menuOpen && e.target.closest('a')) setMenuOpen(false);
        }}
      >
        <div className="container site-header-inner">
          <Link to="/" className="site-logo" aria-label={`${SITE_NAME} home`}>
            <img
              src="/campus-khabar-logo.webp"
              alt={SITE_NAME}
              width="1507"
              height="347"
            />
          </Link>

          <nav
            id="primary-navigation"
            className={`site-nav${menuOpen ? ' site-nav--open' : ''}`}
            aria-label="Primary"
          >
            <Link to="/" className={isActive('/') ? 'active' : ''} onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            {categories.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.slug}`}
                className={isActive(`/category/${c.slug}`) ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                {c.name}
              </Link>
            ))}
            <Link to="/programs" className={isActive('/programs') ? 'active' : ''} onClick={() => setMenuOpen(false)}>
              Programs
            </Link>
          </nav>

          <div className="site-header-actions">
            <Link
              to="/search"
              className="site-action-btn"
              aria-label="Search Campus Kabar"
              title="Search"
            >
              <SearchIcon />
            </Link>
            <Link
              to="/login"
              className="site-staff-link"
              aria-label="Staff login"
              title="Staff login"
            >
              <StaffIcon />
              <span className="site-staff-label">Staff</span>
            </Link>
          </div>

          <button
            type="button"
            className={`site-menu-toggle${menuOpen ? ' is-open' : ''}`}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </header>

      <main id="main-content" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <img
                className="footer-logo"
                src="/campus-khabar-logo.webp"
                alt={SITE_NAME}
                width="1507"
                height="347"
                loading="lazy"
              />
              <p>
                Academic news, updates and information from the campus — stories,
                notices and announcements in one place.
              </p>
              <Link to="/search" className="footer-search">
                Search the archive <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="footer-col">
              <h3>Explore</h3>
              {categories.map((c) => (
                <Link key={c.id} to={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              ))}
              <Link to="/programs">Programs &amp; Syllabi</Link>
            </div>

            <div className="footer-col">
              <h3>Quick links</h3>
              <Link to="/">Home</Link>
              <Link to="/search">Search</Link>
              <Link to="/programs">Programs &amp; Syllabi</Link>
              <Link to="/login">Staff login</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
            </span>
            <span>Made for the campus community.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
