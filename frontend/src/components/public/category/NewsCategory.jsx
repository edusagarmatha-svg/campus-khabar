import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CategoryPagination,
  formatDate,
  postCover,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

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

export default function NewsCategory({ category, posts, total, page, totalPages, onPageChange }) {
  const ref = useReveal(`news-${posts.length}-${page}`);
  const lead = posts[0];
  const rest = posts.slice(1);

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
                {String(total || posts.length).padStart(2, '0')}{' '}
                {total === 1 ? 'story' : 'stories'} on file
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
        {lead && (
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

      <div className="container cat-news-body">
        {posts.length === 0 ? (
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
          <div className="cat-news-grid">
            <div className="cat-news-main">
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

              <div className="news-secondary">
                {rest.map((post, i) => (
                  <article
                    key={post.id}
                    className="news-card"
                    data-reveal
                    style={{ '--reveal-delay': `${80 + i * 70}ms` }}
                  >
                    <Link
                      to={`/posts/${post.slug}`}
                      className="news-card-media"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <img src={postCover(post, 'news')} alt="" loading="lazy" decoding="async" />
                    </Link>
                    <div className="news-card-body">
                      <span className="cat-overline">News</span>
                      <h3>
                        <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                      </h3>
                      {post.summary && <p>{post.summary}</p>}
                      <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                    </div>
                  </article>
                ))}

                {rest.length < 2 && (
                  <article
                    className="news-tip"
                    data-reveal
                    style={{ '--reveal-delay': '160ms' }}
                  >
                    <span className="cat-overline">Have a story tip?</span>
                    <h3>The campus desk is listening.</h3>
                    <p>
                      Spotted something students should know? Staff can publish
                      it straight to the newsroom.
                    </p>
                    <Link to="/login" className="news-tip-link">
                      Staff login <ArrowRight />
                    </Link>
                  </article>
                )}
              </div>
            </div>

            <aside className="cat-news-aside" data-reveal style={{ '--reveal-delay': '120ms' }}>
              <div className="news-aside-card">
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

              <div className="news-aside-list">
                <div className="news-aside-list-head">
                  <span>Latest headlines</span>
                  <span>{String(total || posts.length).padStart(2, '0')}</span>
                </div>
                <ol>
                  {posts.map((post, i) => (
                    <li key={post.id}>
                      <span className="news-aside-index">{String(i + 1).padStart(2, '0')}</span>
                      <span className="news-aside-copy">
                        <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        )}

        <CategoryPagination
          page={page}
          totalPages={totalPages}
          onChange={onPageChange}
          className="cat-pagination--news"
        />
      </div>
    </div>
  );
}
