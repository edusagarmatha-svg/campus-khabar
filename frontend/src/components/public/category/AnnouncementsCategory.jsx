import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CATEGORY_IMAGES,
  CategoryPagination,
  dateParts,
  formatDate,
  postCover,
  postLocation,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

const DESK_LINKS = [
  { label: 'Official notices', to: '/category/notices' },
  { label: 'Programs & syllabi', to: '/programs' },
  { label: 'Search the archive', to: '/search' },
];

export default function AnnouncementsCategory({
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
  const ref = useReveal(`announcements-${revealKey || `${posts.length}-${page}`}`);
  const lead = posts[0];
  const rest = posts.slice(1);
  const count = String(total || posts.length).padStart(2, '0');

  return (
    <div className="cat-bul" ref={ref}>
      <header className="cat-bul-hero">
        <div className="cat-hero-media" aria-hidden="true">
          <img src={CATEGORY_IMAGES.announcements} alt="" />
        </div>
        <div className="cat-hero-veil" aria-hidden="true" />
        <div className="container cat-bul-hero-inner">
          <div className="cat-bul-hero-copy">
            <Breadcrumbs
              items={[{ label: 'Home', to: '/' }, { label: 'Announcements' }]}
              tone="dark"
            />
            <span className="cat-bul-eyebrow">
              <span className="cat-bul-pulse" aria-hidden="true" />
              What&apos;s happening
            </span>
            <h1>Announcements</h1>
            <p>
              {category?.description ||
                'Time-sensitive campus announcements — admissions, events and deadlines.'}
            </p>
            {lead?.published_at && (
              <div className="cat-bul-dateline">
                <span>
                  Last posted{' '}
                  {formatDate(lead.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <span aria-hidden="true">·</span>
                <span>Updated by the campus desk</span>
              </div>
            )}
          </div>
          <div className="cat-bul-count">
            <span className="cat-bul-count-label">On the board</span>
            <strong>{count}</strong>
            <span className="cat-bul-count-sub">
              {count === '01' ? 'live update' : 'live updates'}
            </span>
          </div>
        </div>
      </header>

      <div className="container cat-bul-body">
        {locationBar}
        {posts.length === 0 ? (
          <div className="cat-empty cat-empty--articles" data-reveal>
            <span className="cat-empty-kicker">Announcements</span>
            <h2>{locationActive ? 'No announcements match this location.' : 'Nothing announced yet.'}</h2>
            <p>
              {locationActive
                ? 'Try another district or place, or clear the location filter to see every announcement.'
                : 'When the campus has an admission window, an event or a deadline to share, it will appear here first.'}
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
            {lead && (
              <article className="cat-bul-lead" data-reveal>
                <Link
                  to={`/posts/${lead.slug}`}
                  className="cat-bul-lead-media"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img src={postCover(lead, 'announcements')} alt="" loading="eager" decoding="async" />
                  <span className="cat-bul-lead-tag">Latest update</span>
                  <span className="cat-bul-lead-date">
                    <strong>{dateParts(lead.published_at).day}</strong>
                    <span>
                      {dateParts(lead.published_at).month} {dateParts(lead.published_at).year}
                    </span>
                  </span>
                </Link>
                <div className="cat-bul-lead-copy">
                  <span className="cat-overline">Announcement</span>
                  <h2>
                    <Link to={`/posts/${lead.slug}`}>{lead.title}</Link>
                  </h2>
                  {lead.summary && <p className="cat-bul-lead-summary">{lead.summary}</p>}
                  <div className="cat-bul-lead-meta">
                    <time dateTime={lead.published_at}>
                      {formatDate(lead.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{readingTime(lead.content)}</span>
                    {postLocation(lead) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="post-loc">{postLocation(lead)}</span>
                      </>
                    )}
                    {lead.expires_at && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="cat-bul-valid">
                          Valid until{' '}
                          {formatDate(lead.expires_at, {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="cat-bul-lead-foot">
                    <Link to={`/posts/${lead.slug}`} className="cat-bul-lead-cta">
                      Read the announcement <ArrowRight />
                    </Link>
                    <Link to="/category/notices" className="cat-bul-lead-link">
                      Official notices <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {rest.length > 0 && (
              <section className="cat-bul-more" aria-label="More announcements">
                <div className="cat-bul-more-head">
                  <span className="cat-overline">Also on the board</span>
                  <span className="cat-bul-more-count">
                    {String(rest.length).padStart(2, '0')} more{' '}
                    {rest.length === 1 ? 'update' : 'updates'}
                  </span>
                </div>
                <div className="cat-bul-grid">
                  {rest.map((post, i) => {
                    const d = dateParts(post.published_at);
                    return (
                      <article
                        key={post.id}
                        className="cat-bul-card"
                        data-reveal
                        style={{ '--reveal-delay': `${Math.min(i, 4) * 60}ms` }}
                      >
                        <Link
                          to={`/posts/${post.slug}`}
                          className="cat-bul-card-media"
                          tabIndex={-1}
                          aria-hidden="true"
                        >
                          <img
                            src={postCover(post, 'announcements')}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="cat-bul-chip">
                            <strong>{d.day}</strong> {d.month} {d.year}
                          </span>
                        </Link>
                        <div className="cat-bul-card-body">
                          <span className="cat-overline">Announcement</span>
                          <h3>
                            <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                          </h3>
                          {post.summary && <p>{post.summary}</p>}
                          <div className="cat-bul-card-foot">
                            <Link to={`/posts/${post.slug}`} className="cat-bul-read">
                              See details <ArrowRight />
                            </Link>
                            {postLocation(post) && (
                              <span className="cat-bul-until post-loc">{postLocation(post)}</span>
                            )}
                            {post.expires_at && (
                              <span className="cat-bul-until">
                                Until{' '}
                                {formatDate(post.expires_at, {
                                  day: 'numeric',
                                  month: 'short',
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="cat-bul-strip" data-reveal>
              <div>
                <span className="cat-bul-strip-eyebrow">Stay in the loop</span>
                <h2>Never miss a campus update.</h2>
              </div>
              <div className="cat-bul-strip-links">
                {DESK_LINKS.map((link) => (
                  <Link key={link.to} to={link.to}>
                    {link.label}
                  </Link>
                ))}
              </div>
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
            className="cat-pagination--ann"
          />
        )}
      </div>
    </div>
  );
}
