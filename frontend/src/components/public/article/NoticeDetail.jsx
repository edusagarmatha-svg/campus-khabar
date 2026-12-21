import { Link } from 'react-router-dom';
import TipTapRenderer from '../TipTapRenderer';
import PreviewGate from '../PreviewGate';
import {
  ArrowRight,
  AttachmentsSection,
  Breadcrumbs,
  CalendarIcon,
  ClockIcon,
  ReadingProgress,
  RelatedPosts,
  ShareActions,
  coverAlt,
  formatDate,
  postCover,
  postLocation,
  readingTime,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

export default function NoticeDetail({ post, category, related }) {
  const ref = useReveal(`notice-detail-${post.id}`);
  const cover = postCover(post, 'notices');

  return (
    <article className="detail detail--notice" ref={ref}>
      <ReadingProgress tone="slate" />

      <div className="container detail-notice-wrap">
        <div className="detail-notice-paper" data-reveal>
          <header className="detail-notice-head">
            <div className="detail-notice-topline">
              <Breadcrumbs
                items={[
                  { label: 'Home', to: '/' },
                  { label: 'Notices', to: '/category/notices' },
                  { label: 'Notice' },
                ]}
              />
              <span className="detail-notice-stamp">Official notice</span>
            </div>

            <h1 className="detail-notice-title">{post.title}</h1>

            <div className="detail-notice-meta">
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
                <span className="detail-notice-valid">
                  Valid until {formatDate(post.expires_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              )}
            </div>

            {post.summary && (
              <div className="detail-notice-summary">
                <span>Summary</span>
                <p>{post.summary}</p>
              </div>
            )}
          </header>

          <figure className="detail-notice-figure">
            <img src={cover} alt={coverAlt(post)} loading="eager" decoding="async" />
            {post.cover_image?.alt_text && <figcaption>{post.cover_image.alt_text}</figcaption>}
          </figure>

          <div className="detail-notice-body">
            <TipTapRenderer content={post.content} />
            <AttachmentsSection attachments={post.attachments} />
            {post.is_preview && (
              <PreviewGate
                compact
                title="Login to read the full notice"
                copy="Guests see only a short preview. Login to read the full notice and open attachments."
                loginLabel="Login to read more"
              />
            )}
          </div>

          <footer className="detail-notice-foot">
            <div className="detail-notice-issued">
              <span>Issued by</span>
              <strong>Campus Kabar · {category?.name || 'Official Notices'}</strong>
            </div>
            <ShareActions print />
          </footer>
        </div>

        <aside className="detail-notice-side" data-reveal style={{ '--reveal-delay': '100ms' }}>
          <div className="detail-notice-side-card">
            <span className="detail-rail-label">Official register</span>
            <h2>How to use a notice</h2>
            <ol>
              <li>Read the full circular above — dates and conditions matter.</li>
              <li>Open any attachments for forms, schedules or PDFs.</li>
              <li>Print a copy if the office asks for a signed submission.</li>
            </ol>
            <Link to="/category/notices" className="detail-rail-all">
              All notices <ArrowRight />
            </Link>
          </div>
          <Link to="/category/announcements" className="detail-notice-side-link">
            Time-sensitive updates? Read announcements <ArrowRight />
          </Link>
        </aside>
      </div>

      <RelatedPosts posts={related} category={category} title="Other notices" className="detail-related--notice" />
    </article>
  );
}
