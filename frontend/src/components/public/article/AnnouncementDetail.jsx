import TipTapRenderer from '../TipTapRenderer';
import PreviewGate from '../PreviewGate';
import {
  AttachmentsSection,
  Breadcrumbs,
  CalendarIcon,
  ClockIcon,
  ReadingProgress,
  RelatedPosts,
  ShareActions,
  coverAlt,
  dateParts,
  formatDate,
  postCover,
  postLocation,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

export default function AnnouncementDetail({ post, category, related }) {
  const ref = useReveal(`ann-detail-${post.id}`);
  const cover = postCover(post, 'announcements');
  const d = dateParts(post.published_at);

  return (
    <article className="detail detail--announcement" ref={ref}>
      <ReadingProgress tone="red" />

      <header className="detail-ann-hero">
        <div className="container detail-ann-hero-grid">
          <div className="detail-ann-hero-copy" data-reveal>
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'Announcements', to: '/category/announcements' },
                { label: 'Announcement' },
              ]}
              tone="dark"
            />
            <span className="detail-kicker detail-kicker--light">Announcement</span>
            <h1>{post.title}</h1>
            {post.summary && <p>{post.summary}</p>}
            <div className="detail-ann-hero-meta">
              <span>
                <CalendarIcon />
                <time dateTime={post.published_at}>{formatDate(post.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
              </span>
              <span>
                <ClockIcon />
                {readingTime(post.content)}
              </span>
              {postLocation(post) && (
                <span className="post-loc">{postLocation(post)}</span>
              )}
              {post.expires_at && (
                <span>
                  Valid until {formatDate(post.expires_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>

          <div className="detail-ann-date-card" data-reveal style={{ '--reveal-delay': '100ms' }}>
            <span className="detail-ann-date-month">{d.month} {d.year}</span>
            <strong>{d.day}</strong>
            <span className="detail-ann-date-label">Posted on campus</span>
          </div>
        </div>
      </header>

      <div className="container detail-ann-main">
        <figure className="detail-ann-poster" data-reveal>
          <div className="detail-ann-poster-frame">
            <img src={cover} alt={coverAlt(post)} loading="eager" decoding="async" />
          </div>
          {post.cover_image?.alt_text && <figcaption>{post.cover_image.alt_text}</figcaption>}
        </figure>

        <div className="container detail-ann-body" data-reveal>
          <TipTapRenderer content={post.content} />
          <AttachmentsSection attachments={post.attachments} />
          {post.is_preview && (
            <PreviewGate
              compact
              title="Login to read the full announcement"
              copy="Guests see only a short preview. Login to read the full announcement and open attachments."
              loginLabel="Login to read more"
            />
          )}
        </div>

        <div className="detail-ann-share" data-reveal>
          <span>Share this announcement</span>
          <ShareActions />
        </div>
      </div>

      <RelatedPosts posts={related} category={category} title="More announcements" className="detail-related--ann" />
    </article>
  );
}
