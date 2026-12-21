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

export default function ArticlesCategory({ category, posts, total, page, totalPages, onPageChange }) {
  const ref = useReveal(`articles-${posts.length}-${page}`);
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
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Articles' }]} />
          <div className="cat-art-rule" aria-hidden="true" />
          <div className="cat-art-mast-row">
            <span className="cat-art-issue">Campus Kabar · Essays &amp; opinion</span>
            <span className="cat-art-issue">Issue 01</span>
          </div>
          <h1>Articles</h1>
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
          <div className="cat-art-rule cat-art-rule--double" aria-hidden="true" />
        </div>
      </header>

      <div className="container cat-art-body">
        {posts.length === 0 ? (
          <div className="cat-empty cat-empty--articles" data-reveal>
            <span className="cat-empty-kicker">The next issue</span>
            <h2>The page is open.</h2>
            <p>
              No essays have been published here yet. The first long read is
              being written — until then, the newsroom has the latest.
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
            <article className="cat-art-feature" data-reveal>
              <Link
                to={`/posts/${lead.slug}`}
                className="cat-art-feature-media"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={postCover(lead, 'articles')} alt="" loading="eager" decoding="async" />
                <span className="cat-art-number">01</span>
              </Link>
              <div className="cat-art-feature-copy">
                <span className="cat-art-kicker">Essay</span>
                <h2>
                  <Link to={`/posts/${lead.slug}`}>{lead.title}</Link>
                </h2>
                {lead.summary && <p className="cat-art-deck">{lead.summary}</p>}
                <div className="cat-art-byline">
                  <time dateTime={lead.published_at}>{formatDate(lead.published_at)}</time>
                  <span aria-hidden="true">·</span>
                  <span>{readingTime(lead.content)}</span>
                </div>
                <Link to={`/posts/${lead.slug}`} className="cat-art-read">
                  Read the essay <ArrowRight />
                </Link>
              </div>
            </article>

            {rest.length > 0 ? (
              <div className="cat-art-grid">
                {rest.map((post, i) => (
                  <article
                    key={post.id}
                    className="cat-art-card"
                    data-reveal
                    style={{ '--reveal-delay': `${i * 80}ms` }}
                  >
                    <span className="cat-art-card-number" aria-hidden="true">
                      {String(i + 2).padStart(2, '0')}
                    </span>
                    <span className="cat-art-kicker">Essay</span>
                    <h3>
                      <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                    </h3>
                    {post.summary && <p>{post.summary}</p>}
                    <div className="cat-art-byline">
                      <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{readingTime(post.content)}</span>
                    </div>
                    <Link to={`/posts/${post.slug}`} className="cat-art-read">
                      Read <ArrowRight />
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="cat-art-prompt" data-reveal>
                <span className="cat-art-kicker">Next issue</span>
                <h2>The next essay is being written.</h2>
                <p>
                  Articles publish when a story deserves more room than a
                  headline. In the meantime, the newsroom is still filing.
                </p>
                <Link to="/category/news" className="cat-art-read">
                  Read the news <ArrowRight />
                </Link>
              </div>
            )}
          </>
        )}

        <CategoryPagination
          page={page}
          totalPages={totalPages}
          onChange={onPageChange}
          className="cat-pagination--articles"
        />
      </div>
    </div>
  );
}
