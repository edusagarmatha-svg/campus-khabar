import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { listCategories } from "../../api/categories";
import { listPublicPosts } from "../../api/posts";
import { useAuth } from "../../auth/AuthContext";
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

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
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
  const navigate = useNavigate();
  const { user, loading: authLoading, logout } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'editor';

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    (async () => {
      try {
        const cats = await listCategories();
        if (!active) return;
        setCategories(
          Array.isArray(cats)
            ? cats
                .filter((c) => c.is_active !== false)
                .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            : [],
        );
      } catch {
        if (active) setCategories([]);
      }
    })();
    (async () => {
      try {
        const res = await listPublicPosts({ limit: 1 });
        if (active) setTickerPost((res?.data || [])[0] || null);
      } catch {
        if (active) setTickerPost(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogout() {
    await logout();
    navigate('/');
  }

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

  const tickerLabel = user && tickerPost
    ? tickerPost.title
    : 'Campus news, updates and information — all in one place';
  const tickerHref = tickerPost ? `/posts/${tickerPost.slug}` : '/search';
  const gateFrom = `${location.pathname}${location.search}`;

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

          {user && tickerPost ? (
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

          {user ? (
            <>
              <span className="top-bar-user" title={user.email}>
                {user.name}
              </span>
              {isStaff && (
                <Link to="/admin" className="top-bar-admin">
                  <LockIcon />
                  Admin
                </Link>
              )}
              <button type="button" className="top-bar-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="top-bar-admin">
              <LockIcon />
              Admin Login
            </Link>
          )}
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
            {user &&
              categories.slice(0, 6).map((c) => (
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
        {authLoading ? (
          <div className="container page-center member-gate-loading">
            <p>Loading…</p>
          </div>
        ) : user ? (
          <Outlet />
        ) : (
          <section className="member-gate" aria-labelledby="member-gate-heading">
            <div className="container member-gate-inner">
              <span className="member-gate-icon" aria-hidden="true">
                <LockIcon />
              </span>
              <span className="cat-overline">Members only</span>
              <h1 id="member-gate-heading">Login to read Campus Kabar</h1>
              <p>
                News, articles, notices, announcements and programmes are for
                signed-in members. Create a free account or login to continue.
              </p>
              <div className="member-gate-actions">
                <Link to="/login" state={{ from: gateFrom }} className="cat-btn cat-btn--red">
                  Login
                </Link>
                <Link to="/signup" state={{ from: gateFrom }} className="cat-btn cat-btn--ink">
                  Create account
                </Link>
              </div>
            </div>
          </section>
        )}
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
              {user &&
                categories.map((c) => (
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
              {user ? (
                <>
                  {isStaff && <Link to="/admin">Admin console</Link>}
                  <button type="button" className="footer-link-btn" onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login">Staff login</Link>
              )}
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
