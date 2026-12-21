import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CATEGORY_NAMES,
  CategoryPagination,
  formatDate,
  postCover,
  postLocation,
  readingTime,
  TYPE_TO_SLUG,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';
import { useAuth } from '../../../auth/AuthContext';

function SearchIcon({ size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function slugFor(post) {
  return TYPE_TO_SLUG[post?.post_type] || 'news';
}

function todayLine() {
  try {
    return new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function NewsCategory({
  category,
  posts,
  total,
  page,
  totalPages,
  onPageChange,
  categories = [],
  catCounts = {},
  newsFilters = { q: '', scope: 'news' },
  onNewsFiltersChange,
  locationBar,
  locationActive = false,
  onClearLocation,
  isGuest = false,
  previewGate = null,
  revealKey,
}) {
  const ref = useReveal(`news-${revealKey || `${posts.length}-${page}-${newsFilters.q}-${newsFilters.scope}`}`);
  const { user } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'editor';
  const clearAllFilters = () => {
    setQInput('');
    clearTimeout(debounceRef.current);
    onNewsFiltersChange?.({ q: '', scope: 'news' });
    if (locationActive) onClearLocation?.();
  };
  const lead = posts[0];
  const rest = posts.slice(1);
  const [qInput, setQInput] = useState(newsFilters.q || '');
  const [prevQ, setPrevQ] = useState(newsFilters.q || '');
  const debounceRef = useRef(null);

  if ((newsFilters.q || '') !== prevQ) {
    setPrevQ(newsFilters.q || '');
    setQInput(newsFilters.q || '');
  }

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const commitQuery = (value) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onNewsFiltersChange?.({ q: value.trim(), scope: newsFilters.scope });
    }, 350);
  };

  const selectScope = (scope) => {
    clearTimeout(debounceRef.current);
    onNewsFiltersChange?.({ q: qInput.trim(), scope });
  };

  const filtering = Boolean(newsFilters.q?.trim()) || newsFilters.scope !== 'news' || locationActive;
  const scopeName =
    newsFilters.scope === 'all'
      ? 'all sections'
      : (categories.find((c) => c.slug === newsFilters.scope)?.name ||
        CATEGORY_NAMES[newsFilters.scope] ||
        newsFilters.scope);
  const allCount = Object.values(catCounts).reduce((a, b) => a + (b || 0), 0);

  return (
    <div className="cat-news" ref={ref}>
      <header className="cat-news-mast">
        <div className="cat-hero-media" aria-hidden="true">
          <img src={CATEGORY_IMAGES.news} alt="" />
        </div>
        <div className="cat-hero-veil" aria-hidden="true" />
        <div className="container cat-news-mast-inner">
          <div className="cat-news-mast-copy">
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'News' }]} tone="dark" />
            <span className="cat-news-eyebrow">
              <span className="cat-news-pulse" aria-hidden="true" />
              The newsroom
            </span>
            <h1>News</h1>
            <p>
              {category?.description ||
                'Campus news and updates, reported as they happen.'}
            </p>
            <div className="cat-news-dateline">
              <span>{todayLine()}</span>
              <span aria-hidden="true">·</span>
              <span>
                {filtering
                  ? `${total} ${total === 1 ? 'result' : 'results'}`
                  : `${String(total || posts.length).padStart(2, '0')} ${
                      total === 1 ? 'story' : 'stories'
                    } on file`}
              </span>
              {lead?.published_at && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Latest filed {formatDate(lead.published_at)}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="cat-news-stamp" aria-label="News desk summary">
            <span className="cat-news-stamp-label">Campus desk</span>
            <strong>{String(total || posts.length).padStart(2, '0')}</strong>
            <span>{total === 1 ? 'published story' : 'published stories'}</span>
            {lead?.published_at && (
              <span className="cat-news-stamp-date">
                Last filed {formatDate(lead.published_at)}
              </span>
            )}
          </div>
        </div>
        {lead && !filtering && (
          <div className="container cat-news-ticker">
            <span className="cat-news-ticker-label">
              <span className="cat-news-ticker-dot" aria-hidden="true" />
              Latest
            </span>
            <Link to={`/posts/${lead.slug}`} className="cat-news-ticker-title">
              {lead.title}
            </Link>
            <time dateTime={lead.published_at}>{formatDate(lead.published_at)}</time>
          </div>
        )}
      </header>

      <div className="container news-toolbar">
        <label className="news-search">
          <SearchIcon />
          <input
            type="search"
            value={qInput}
            onChange={(e) => {
              setQInput(e.target.value);
              commitQuery(e.target.value);
            }}
            placeholder="Search stories — try “scholarship” or “admissions”…"
            aria-label="Search news and campus updates"
          />
          {qInput && (
            <button
              type="button"
              className="news-search-clear"
              onClick={() => {
                setQInput('');
                clearTimeout(debounceRef.current);
                onNewsFiltersChange?.({ q: '', scope: newsFilters.scope });
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </label>
        <div className="news-chips" role="group" aria-label="Filter by section">
          <button
            type="button"
            className={`news-chip${newsFilters.scope === 'all' ? ' is-active' : ''}`}
            onClick={() => selectScope('all')}
            aria-pressed={newsFilters.scope === 'all'}
          >
            All sections
            {allCount > 0 && <em>{allCount}</em>}
          </button>
          {categories.map((c) => (
            <button
              key={c.id || c.slug}
              type="button"
              className={`news-chip${newsFilters.scope === c.slug ? ' is-active' : ''}`}
              onClick={() => selectScope(c.slug)}
              aria-pressed={newsFilters.scope === c.slug}
            >
              {c.name}
              {(catCounts[c.slug] ?? 0) > 0 && <em>{catCounts[c.slug]}</em>}
            </button>
          ))}
        </div>
      </div>

      <div className="container cat-news-body">
        {locationBar}
        {filtering ? (
          <>
            <div className="news-results-head" data-reveal>
              <p>
                {total === 0
                  ? 'No stories matched'
                  : `${String(total).padStart(2, '0')} ${total === 1 ? 'story' : 'stories'} matched`}
                {newsFilters.q?.trim() && (
                  <>
                    {' '}for “<strong>{newsFilters.q.trim()}</strong>”
                  </>
                )}
                {newsFilters.scope !== 'all' && newsFilters.scope !== 'news' && (
                  <> in {scopeName}</>
                )}
                {newsFilters.scope === 'all' && <> across {scopeName}</>}
              </p>
              {(newsFilters.q?.trim() || newsFilters.scope !== 'news' || locationActive) && (
                <button
                  type="button"
                  className="news-results-clear"
                  onClick={clearAllFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
            {posts.length === 0 ? (
              <div className="cat-empty cat-empty--news" data-reveal>
                <span className="cat-empty-kicker">Newsroom</span>
                <h2>Nothing on file for that search.</h2>
                <p>
                  Try a different keyword or section — the archive covers news,
                  articles, notices and announcements.
                </p>
                <div className="cat-empty-actions">
                  <button
                    type="button"
                    className="cat-btn cat-btn--red"
                    onClick={clearAllFilters}
                  >
                    Back to latest news <ArrowRight />
                  </button>
                </div>
              </div>
            ) : (
              <ol className="news-results">
                {posts.map((post) => {
                  const pSlug = slugFor(post);
                  return (
                    <li key={post.id} className="news-result" data-reveal>
                      <Link
                        to={`/posts/${post.slug}`}
                        className="news-result-media"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <img
                          src={postCover(post, pSlug)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>
                      <div className="news-result-body">
                        <span className="news-result-cat">
                          {CATEGORY_NAMES[pSlug] || pSlug}
                        </span>
                        <h3>
                          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                        </h3>
                        {post.summary && <p>{post.summary}</p>}
                        <div className="news-result-meta">
                          <time dateTime={post.published_at}>
                            {formatDate(post.published_at, {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </time>
                          <span aria-hidden="true">·</span>
                          <span>{readingTime(post.content)}</span>
                          {postLocation(post) && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="post-loc">{postLocation(post)}</span>
                            </>
                          )}
                          <Link to={`/posts/${post.slug}`} className="news-result-read">
                            Read story <ArrowRight />
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        ) : posts.length === 0 ? (
          <div className="cat-empty cat-empty--news" data-reveal>
            <span className="cat-empty-kicker">Newsroom</span>
            <h2>The desk is quiet — for now.</h2>
            <p>
              No news has been filed in this section yet. When the campus has
              something to report, the story will land here first.
            </p>
            <div className="cat-empty-actions">
              <Link to="/category/announcements" className="cat-btn cat-btn--red">
                Read announcements <ArrowRight />
              </Link>
              <Link to="/search" className="cat-btn cat-btn--ghost">
                Search the archive
              </Link>
            </div>
          </div>
        ) : (
          <>
            <article className="news-lead" data-reveal>
              <Link
                to={`/posts/${lead.slug}`}
                className="news-lead-media"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src={postCover(lead, 'news')}
                  alt=""
                  loading="eager"
                  decoding="async"
                />
                <span className="news-lead-tag">Top story</span>
              </Link>
              <div className="news-lead-copy">
                <span className="cat-overline">Campus news</span>
                <h2>
                  <Link to={`/posts/${lead.slug}`}>{lead.title}</Link>
                </h2>
                {lead.summary && <p>{lead.summary}</p>}
                <div className="news-lead-foot">
                  <span className="news-lead-meta">
                    <time dateTime={lead.published_at}>
                      {formatDate(lead.published_at, {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{readingTime(lead.content)}</span>
                  </span>
                  <Link to={`/posts/${lead.slug}`} className="news-read">
                    Read the story <ArrowRight />
                  </Link>
                </div>
              </div>
            </article>

            {rest.length > 0 && (
              <ol className="news-wire">
                {rest.map((post, i) => (
                  <li
                    key={post.id}
                    className={`news-wire-item${i % 2 === 1 ? ' news-wire-item--flip' : ''}`}
                    data-reveal
                    style={{ '--reveal-delay': `${60 + i * 60}ms` }}
                  >
                    <div className="news-wire-content">
                      <span className="cat-overline">News</span>
                      <h3>
                        <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                      </h3>
                      {post.summary && <p>{post.summary}</p>}
                      <div className="news-wire-meta">
                        <time dateTime={post.published_at}>
                          {formatDate(post.published_at, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{readingTime(post.content)}</span>
                        {postLocation(post) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="post-loc">{postLocation(post)}</span>
                          </>
                        )}
                        <Link to={`/posts/${post.slug}`} className="news-wire-read">
                          Read story <ArrowRight />
                        </Link>
                      </div>
                    </div>
                    <span className="news-wire-spine" aria-hidden="true">
                      <span className="news-wire-dot" />
                    </span>
                    <Link
                      to={`/posts/${post.slug}`}
                      className="news-wire-media"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <img
                        src={postCover(post, 'news')}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </Link>
                  </li>
                ))}
              </ol>
            )}

            <div className="news-wire-foot">
              <div className="news-aside-card" data-reveal>
                <span className="cat-overline cat-overline--light">From the desk</span>
                <h2>Reporting the campus, as it happens.</h2>
                <p>
                  News, student voices and the decisions that shape campus life —
                  filed and dated, so you always know what changed.
                </p>
                <Link to="/search" className="news-aside-link">
                  Search the archive <ArrowRight />
                </Link>
              </div>

              <article className="news-tip" data-reveal>
                <span className="cat-overline">Have a story tip?</span>
                <h3>The campus desk is listening.</h3>
                <p>
                  Spotted something students should know? Staff can publish
                  it straight to the newsroom.
                </p>
                {isStaff ? (
                  <Link to="/admin" className="news-tip-link">
                    Staff console <ArrowRight />
                  </Link>
                ) : (
                  <Link to="/search" className="news-tip-link">
                    Search the archive <ArrowRight />
                  </Link>
                )}
              </article>
            </div>
          </>
        )}

        {isGuest ? (
          previewGate
        ) : (
          <CategoryPagination
            page={page}
            totalPages={totalPages}
            onChange={onPageChange}
            className="cat-pagination--news"
          />
        )}
      </div>
    </div>
  );
}
