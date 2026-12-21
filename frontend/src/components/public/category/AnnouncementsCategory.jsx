import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CategoryPagination,
  dateParts,
  formatDate,
  postCover,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

export default function AnnouncementsCategory({ category, posts, total, page, totalPages, onPageChange }) {
  const ref = useReveal(`announcements-${posts.length}-${page}`);
  const single = posts.length === 1;

  return (
    <div className="cat-ann" ref={ref}>
      <header className="cat-ann-hero">
        <div className="cat-hero-media" aria-hidden="true">
          <img src={CATEGORY_IMAGES.announcements} alt="" />
        </div>
        <div className="cat-hero-veil" aria-hidden="true" />
        <div className="container cat-ann-hero-inner">
          <div className="cat-ann-hero-copy">
            <Breadcrumbs
              items={[{ label: 'Home', to: '/' }, { label: 'Announcements' }]}
              tone="dark"
            />
            <span className="cat-ann-eyebrow">
              <span className="cat-ann-pulse" aria-hidden="true" />
              What&apos;s happening
            </span>
            <h1>Announcements</h1>
            <p>
              {category?.description ||
                'Time-sensitive campus announcements — admissions, events and deadlines.'}
            </p>
          </div>
          <div className="cat-ann-count">
            <strong>{String(total || posts.length).padStart(2, '0')}</strong>
            <span>{total === 1 ? 'live update' : 'live updates'}</span>
          </div>
        </div>
      </header>

      <div className="container cat-ann-body">
        {posts.length === 0 ? (
          <div className="cat-empty cat-empty--ann" data-reveal>
            <span className="cat-empty-kicker">Announcements</span>
            <h2>Nothing announced yet.</h2>
            <p>
              When the campus has an admission window, an event or a deadline to
              share, it will appear here first.
            </p>
            <div className="cat-empty-actions">
              <Link to="/category/notices" className="cat-btn cat-btn--red">
                Read notices <ArrowRight />
              </Link>
              <Link to="/programs" className="cat-btn cat-btn--ghost">
                Browse programs
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className={`cat-ann-grid${single ? ' cat-ann-grid--single' : ''}`}>
              {posts.map((post, i) => {
                const d = dateParts(post.published_at);
                return (
                  <article
                    key={post.id}
                    className={`cat-ann-card${i === 0 ? ' cat-ann-card--lead' : ''}`}
                    data-reveal
                    style={{ '--reveal-delay': `${i * 80}ms` }}
                  >
                    <Link
                      to={`/posts/${post.slug}`}
                      className="cat-ann-media"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <img src={postCover(post, 'announcements')} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                    </Link>
                    <div className="cat-ann-card-body">
                      <span className="cat-ann-date">
                        <strong>{d.day}</strong>
                        <span>
                          {d.month} {d.year}
                        </span>
                      </span>
                      <div className="cat-ann-copy">
                        <span className="cat-ann-tag">Announcement</span>
                        <h2>
                          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                        </h2>
                        {post.summary && <p>{post.summary}</p>}
                        <div className="cat-ann-card-foot">
                          <Link to={`/posts/${post.slug}`} className="cat-ann-read">
                            See details <ArrowRight />
                          </Link>
                          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {posts.length < 3 && (
              <div className="cat-ann-strip" data-reveal>
                <div>
                  <span className="cat-ann-strip-eyebrow">Stay in the loop</span>
                  <h2>Never miss a campus update.</h2>
                </div>
                <div className="cat-ann-strip-links">
                  <Link to="/category/notices">Official notices</Link>
                  <Link to="/programs">Programs &amp; syllabi</Link>
                  <Link to="/search">Search everything</Link>
                </div>
              </div>
            )}
          </>
        )}

        <CategoryPagination
          page={page}
          totalPages={totalPages}
          onChange={onPageChange}
          className="cat-pagination--ann"
        />
      </div>
    </div>
  );
}
