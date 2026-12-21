import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CategoryPagination,
  formatDate,
  postCover,
  postLocation,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';
import { useAuth } from '../../../auth/AuthContext';

export default function ArticlesCategory({
  category,
  posts,
  total,
  page,
  totalPages,
  onPageChange,
  locationBar,
  locationActive = false,
  isGuest = false,
  previewGate = null,
  revealKey,
}) {
  const ref = useReveal(`articles-${revealKey || `${posts.length}-${page}`}`);
  const { user } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'editor';
  const lead = posts[0];
  const rest = posts.slice(1);

  return (
    <div className="cat-articles" ref={ref}>
      <header className="cat-art-mast">
        <div className="cat-hero-media" aria-hidden="true">
          <img src={CATEGORY_IMAGES.articles} alt="" />
        </div>
        <div className="cat-hero-veil" aria-hidden="true" />
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Articles' }]} tone="dark" />
          <div className="cat-art-mast-row">
            <span>Campus Kabar · Essays &amp; opinion</span>
            <span className="cat-art-issue--tag">Issue 01</span>
          </div>
          <div className="cat-art-rule" aria-hidden="true" />
          <h1>Articles</h1>
          <div className="cat-art-rule cat-art-rule--double" aria-hidden="true" />
          <p className="cat-art-sub">
            {category?.description ||
              'In-depth stories, student voices and considered opinion from the campus.'}
          </p>
          <div className="cat-art-mast-foot">
            <span>
              {String(total || posts.length).padStart(2, '0')}{' '}
              {total === 1 ? 'piece' : 'pieces'} in this issue
            </span>
            <span>Edited by the campus desk</span>
          </div>
        </div>
      </header>

      <div className="container cat-art-body">
        {locationBar}
        {posts.length === 0 ? (
          <div className="cat-empty cat-empty--articles" data-reveal>
            <span className="cat-empty-kicker">The next issue</span>
            <h2>{locationActive ? 'No articles match this location.' : 'The page is open.'}</h2>
            <p>
              {locationActive
                ? 'Try another district or place, or clear the location filter to see every article.'
                : 'No essays have been published here yet. The first long read is being written — until then, the newsroom has the latest.'}
            </p>
            <div className="cat-empty-actions">
              <Link to="/category/news" className="cat-btn cat-btn--ink">
                Read the news <ArrowRight />
              </Link>
              <Link to="/search" className="cat-btn cat-btn--line">
                Search the archive
              </Link>
            </div>
          </div>
        ) : (
          <>
            <article className="art-cover" data-reveal>
              <Link
                to={`/posts/${lead.slug}`}
                className="art-cover-media"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src={postCover(lead, 'articles')}
                  alt=""
                  loading="eager"
                  decoding="async"
                />
                <span className="art-cover-tag">Cover essay</span>
              </Link>
              <div className="art-cover-copy">
                <span className="cat-overline">Essay of the issue</span>
                <h2>
                  <Link to={`/posts/${lead.slug}`}>{lead.title}</Link>
                </h2>
                {lead.summary && <p className="art-cover-deck">{lead.summary}</p>}
                <div className="art-cover-foot">
                  <span className="art-cover-meta">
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
                  <Link to={`/posts/${lead.slug}`} className="art-cover-read">
                    Read the essay <ArrowRight />
                  </Link>
                </div>
              </div>
            </article>

            {rest.length > 0 && (
              <section className="art-index" aria-label="More essays in this issue">
                <div className="art-index-head">
                  <span className="cat-overline">In this issue</span>
                  <span className="art-index-count">
                    {String(rest.length).padStart(2, '0')} more{' '}
                    {rest.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>
                <ol className="art-index-list">
                  {rest.map((post, i) => (
                    <li
                      key={post.id}
                      className="art-index-item"
                      data-reveal
                      style={{ '--reveal-delay': `${60 + i * 60}ms` }}
                    >
                      <span className="art-index-number" aria-hidden="true">
                        {String(i + 2).padStart(2, '0')}
                      </span>
                      <div className="art-index-copy">
                        <span className="cat-overline">Essay</span>
                        <h3>
                          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                        </h3>
                        {post.summary && <p>{post.summary}</p>}
                        <div className="art-index-meta">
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
                          <Link to={`/posts/${post.slug}`} className="art-index-read">
                            Read <ArrowRight />
                          </Link>
                        </div>
                      </div>
                      <Link
                        to={`/posts/${post.slug}`}
                        className="art-index-media"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <img
                          src={postCover(post, 'articles')}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="art-foot">
              <div className="news-aside-card" data-reveal>
                <span className="cat-overline cat-overline--light">From the essays desk</span>
                <h2>Long reads, filed when they are ready.</h2>
                <p>
                  Essays and opinion take the time a story deserves — reported,
                  argued and edited before they reach these pages.
                </p>
                <Link to="/category/news" className="news-aside-link">
                  Catch up on the news <ArrowRight />
                </Link>
              </div>

              <article className="news-tip" data-reveal>
                <span className="cat-overline">Have a story to tell?</span>
                <h3>The essays desk reads every pitch.</h3>
                <p>
                  Students and staff can pitch a long read — interviews,
                  investigations and campus issues welcome.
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
            className="cat-pagination--articles"
          />
        )}
      </div>
    </div>
  );
}
