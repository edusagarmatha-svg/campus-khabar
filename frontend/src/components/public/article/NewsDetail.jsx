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

export default function NewsDetail({ post, category, related }) {
  const ref = useReveal(`news-detail-${post.id}`);
  const cover = postCover(post, 'news');

  return (
    <article className="detail detail--news" ref={ref}>
      <ReadingProgress tone="navy" />

      <header className="detail-news-head">
        <div className="container detail-news-head-grid">
          <div data-reveal>
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'News', to: '/category/news' },
                { label: 'Story' },
              ]}
            />
            <span className="detail-kicker">News</span>
            <h1 className="detail-title">{post.title}</h1>
            {post.summary && <p className="detail-deck">{post.summary}</p>}
            <div className="detail-meta">
              <span>
                <CalendarIcon />
                <time dateTime={post.published_at}>{formatDate(post.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
              </span>
              <span>
                <ClockIcon />
                {readingTime(post.content)}
              </span>
              <Link to={`/category/${category?.slug || 'news'}`}>
                {category?.name || 'News'}
              </Link>
              {postLocation(post) && <span className="post-loc">{postLocation(post)}</span>}
            </div>
          </div>

          <aside className="detail-news-brief" data-reveal style={{ '--reveal-delay': '100ms' }}>
            <span className="detail-brief-label">The brief</span>
            <p>{post.summary || 'The full report is below — filed by the Campus Kabar news desk.'}</p>
            <ShareActions />
          </aside>
        </div>
      </header>

      <figure className="container detail-news-figure" data-reveal>
        <div className="detail-news-figure-frame">
          <img src={cover} alt={coverAlt(post)} loading="eager" decoding="async" />
        </div>
        {post.cover_image?.alt_text && <figcaption>{post.cover_image.alt_text}</figcaption>}
      </figure>

      <div className="container detail-news-layout">
        <div className="detail-news-story" data-reveal>
          <TipTapRenderer content={post.content} />
          <AttachmentsSection attachments={post.attachments} />
          {post.is_preview && (
            <PreviewGate
              compact
              title="Login to read the full story"
              copy="Guests see only a short preview. Login to read the full story and open attachments."
              loginLabel="Login to read more"
            />
          )}
          <div className="detail-end-mark">
            <span>Campus Kabar · {category?.name || 'News'} desk</span>
            <ShareActions />
          </div>
        </div>

        <aside className="detail-news-rail" data-reveal style={{ '--reveal-delay': '100ms' }}>
          <div className="detail-rail-card">
            <span className="detail-rail-label">{category?.name || 'News'} desk</span>
            <h2>More headlines</h2>
            {related.length > 0 ? (
              <ol>
                {related.map((item, i) => (
                  <li key={item.id}>
                    <span className="detail-rail-index">{String(i + 1).padStart(2, '0')}</span>
                    <span className="detail-rail-copy">
                      <Link to={`/posts/${item.slug}`}>{item.title}</Link>
                      <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="detail-rail-empty">
                More stories are on the way. Search the archive for everything
                published so far.
              </p>
            )}
            <Link to={`/category/${category?.slug || 'news'}`} className="detail-rail-all">
              All {category?.name || 'news'} <ArrowRight />
            </Link>
          </div>
          <Link to="/search" className="detail-rail-search">
            Search the archive <ArrowRight />
          </Link>
        </aside>
      </div>

      <RelatedPosts posts={related} category={category} title="Keep reading" className="detail-related--news" />
    </article>
  );
}
