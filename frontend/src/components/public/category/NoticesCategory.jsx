import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CategoryPagination,
  dateParts,
  formatDate,
  postCover,
  postLocation,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

const DESK_LINKS = [
  { label: 'Announcements', to: '/category/announcements' },
  { label: 'Programs & syllabi', to: '/programs' },
  { label: 'Search the archive', to: '/search' },
];

function noticeStatus(post) {
  if (!post?.expires_at) return { label: 'On record', tone: 'open' };
  const end = new Date(post.expires_at);
  if (Number.isNaN(end.getTime())) return { label: 'On record', tone: 'open' };
  if (end.getTime() < Date.now()) return { label: 'Closed', tone: 'closed' };
  return {
    label: `Valid until ${formatDate(post.expires_at, { day: 'numeric', month: 'short' })}`,
    tone: 'open',
  };
}

export default function NoticesCategory({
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
  const ref = useReveal(`notices-${revealKey || `${posts.length}-${page}`}`);
  const count = String(total || posts.length).padStart(2, '0');
  const latest = posts[0];

  return (
    <div className="cat-reg" ref={ref}>
      <header className="cat-reg-mast">
        <div className="container cat-reg-mast-inner">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Notices' }]} tone="dark" />
          <div className="cat-reg-mast-row">
            <span>Campus Kabar · Public record</span>
            <span className="cat-reg-seal">Official register</span>
          </div>
          <div className="cat-reg-rule" aria-hidden="true" />
          <h1>Notices</h1>
          <div className="cat-reg-rule cat-reg-rule--double" aria-hidden="true" />
          <p className="cat-reg-sub">
            {category?.description ||
              'Official notices for students and staff, issued and dated by the campus office.'}
          </p>
          <div className="cat-reg-mast-foot">
            <span>
              {count} {count === '01' ? 'notice' : 'notices'} on file
            </span>
            {latest?.published_at && (
              <span>
                Latest filed{' '}
                {formatDate(latest.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            )}
            <span>Issued by the campus office</span>
          </div>
        </div>
      </header>

      <div className="container cat-reg-body">
        {locationBar}
        <div className="cat-reg-grid">
          <section className="cat-reg-main" aria-label="Notice register" data-reveal>
            <div className="cat-reg-head">
              <span>The register</span>
              <span>Newest first</span>
            </div>

            {posts.length === 0 ? (
              <div className="cat-reg-empty">
                <span className="cat-reg-pin" aria-hidden="true" />
                <span className="cat-overline">Notice board</span>
                <h2>{locationActive ? 'No notices match this location.' : 'No notices on the board today.'}</h2>
                <p>
                  {locationActive
                    ? 'Try another district or place, or clear the location filter to see every notice.'
                    : 'Notices appear here the moment the campus office publishes them. Check the announcements desk for time-sensitive updates.'}
                </p>
                <Link to="/category/announcements" className="cat-btn cat-btn--ink">
                  Read announcements <ArrowRight />
                </Link>
              </div>
            ) : (
              <ol className="cat-reg-list">
                {posts.map((post, i) => {
                  const d = dateParts(post.published_at);
                  const status = noticeStatus(post);
                  const number = page > 1 ? (page - 1) * 12 + i + 1 : i + 1;
                  return (
                    <li
                      key={post.id}
                      data-reveal
                      style={{ '--reveal-delay': `${Math.min(i, 5) * 50}ms` }}
                    >
                      <Link to={`/posts/${post.slug}`} className="cat-reg-row">
                        <span className="cat-reg-no" aria-hidden="true">
                          {String(number).padStart(2, '0')}
                        </span>
                        <span className="cat-reg-date">
                          <strong>{d.day}</strong>
                          <span>
                            {d.month} {d.year}
                          </span>
                        </span>
                        <span className="cat-reg-thumb" aria-hidden="true">
                          <img
                            src={postCover(post, 'notices')}
                            alt=""
                            loading={i === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                          />
                        </span>
                        <span className="cat-reg-copy">
                          <span className="cat-reg-meta">
                            <span className="cat-reg-tag">Notice</span>
                            {postLocation(post) && (
                              <span className="post-loc">{postLocation(post)}</span>
                            )}
                            <span className={`cat-reg-status cat-reg-status--${status.tone}`}>
                              {status.label}
                            </span>
                          </span>
                          <span className="cat-reg-title">{post.title}</span>
                          {post.summary && <span className="cat-reg-summary">{post.summary}</span>}
                          <span className="cat-reg-foot">
                            <span>{readingTime(post.content)}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Filed{' '}
                              {formatDate(post.published_at, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </span>
                        </span>
                        <span className="cat-reg-go" aria-hidden="true">
                          <ArrowRight size={16} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <aside className="cat-reg-aside" data-reveal style={{ '--reveal-delay': '80ms' }}>
            <div className="cat-reg-memo">
              <span className="cat-reg-memo-label">On the board</span>
              <strong>{count}</strong>
              <span className="cat-reg-memo-sub">
                {count === '01' ? 'notice in force' : 'notices in force'}
              </span>
              <p>
                Every notice is dated and filed by the campus office. Open one to read the full
                circular and check its deadline.
              </p>
              {latest?.published_at && (
                <span className="cat-reg-memo-date">
                  Latest:{' '}
                  {formatDate(latest.published_at, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>

            <div className="cat-reg-desk">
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

            <div className="cat-reg-note">
              <span className="cat-reg-note-mark" aria-hidden="true">
                i
              </span>
              <p>
                Notices leave the register when their deadline passes. Check the date on every
                circular before you act.
              </p>
            </div>
          </aside>
        </div>

        {isGuest ? (
          previewGate
        ) : (
          <CategoryPagination
            page={page}
            totalPages={totalPages}
            onChange={onPageChange}
            className="cat-pagination--notices"
          />
        )}
      </div>
    </div>
  );
}
