import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CategoryPagination,
  dateParts,
  formatDate,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

const DESK_LINKS = [
  { label: 'Announcements', to: '/category/announcements' },
  { label: 'Programs & syllabi', to: '/programs' },
  { label: 'Search the archive', to: '/search' },
];

export default function NoticesCategory({ category, posts, total, page, totalPages, onPageChange }) {
  const ref = useReveal(`notices-${posts.length}-${page}`);

  return (
    <div className="cat-notices" ref={ref}>
      <header className="cat-notice-mast">
        <div className="cat-hero-media" aria-hidden="true">
          <img src={CATEGORY_IMAGES.notices} alt="" />
        </div>
        <div className="cat-hero-veil" aria-hidden="true" />
        <div className="container cat-notice-mast-inner">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Notices' }]} tone="dark" />
          <div className="cat-notice-title-row">
            <div>
              <span className="cat-notice-eyebrow">Official register</span>
              <h1>Notices</h1>
              <p>
                {category?.description ||
                  'Official notices for students and staff, published by the campus office.'}
              </p>
            </div>
            <span className="cat-notice-badge">
              <span className="cat-notice-badge-dot" aria-hidden="true" />
              Verified by the campus desk
            </span>
          </div>
        </div>
      </header>

      <div className="container cat-notice-body">
        <div className="cat-notice-grid">
          <div className="cat-notice-main" data-reveal>
            <div className="cat-notice-list-head">
              <span>Date</span>
              <span>Notice</span>
              <span>{String(total || posts.length).padStart(2, '0')} on file</span>
            </div>

            {posts.length === 0 ? (
              <div className="cat-notice-empty">
                <span className="cat-notice-pin" aria-hidden="true" />
                <span className="cat-notice-empty-kicker">Notice board</span>
                <h2>No notices on the board today.</h2>
                <p>
                  Notices appear here the moment the campus office publishes
                  them. Check the announcements desk for time-sensitive updates.
                </p>
                <Link to="/category/announcements" className="cat-btn cat-btn--ink">
                  Read announcements <ArrowRight />
                </Link>
              </div>
            ) : (
              <ul className="cat-notice-rows">
                {posts.map((post) => {
                  const d = dateParts(post.published_at);
                  return (
                    <li key={post.id}>
                      <Link to={`/posts/${post.slug}`} className="cat-notice-row">
                        <span className="cat-notice-date">
                          <strong>{d.day}</strong>
                          <span>
                            {d.month} {d.year}
                          </span>
                        </span>
                        <span className="cat-notice-copy">
                          <span className="cat-notice-row-kicker">Notice</span>
                          <span className="cat-notice-row-title">{post.title}</span>
                          {post.summary && <span className="cat-notice-row-summary">{post.summary}</span>}
                        </span>
                        <span className="cat-notice-row-side">
                          <span className="cat-notice-chip">Official</span>
                          <span className="cat-notice-arrow" aria-hidden="true">
                            <ArrowRight />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <aside className="cat-notice-aside" data-reveal style={{ '--reveal-delay': '100ms' }}>
            <div className="cat-notice-memo">
              <span className="cat-notice-memo-label">On the board</span>
              <strong>{String(total || posts.length).padStart(2, '0')}</strong>
              <span className="cat-notice-memo-sub">
                {total === 1 ? 'official notice' : 'official notices'}
              </span>
              <p>
                Every notice is dated and filed by the campus office. Open one
                to read the full circular or download its attachment.
              </p>
              {posts[0]?.published_at && (
                <span className="cat-notice-memo-date">
                  Latest: {formatDate(posts[0].published_at, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>

            <div className="cat-notice-desk">
              <h2>The quick desk</h2>
              <ul>
                {DESK_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>
                      {link.label}
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <CategoryPagination
          page={page}
          totalPages={totalPages}
          onChange={onPageChange}
          className="cat-pagination--notices"
        />
      </div>
    </div>
  );
}
