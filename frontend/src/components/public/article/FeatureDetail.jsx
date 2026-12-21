import { Link } from 'react-router-dom';
import TipTapRenderer from '../TipTapRenderer';
import PreviewGate from '../PreviewGate';
import {
  ArrowRight,
  AttachmentsSection,
  Breadcrumbs,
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

export default function FeatureDetail({ post, category, related }) {
  const ref = useReveal(`feature-detail-${post.id}`);
  const cover = postCover(post, 'articles');

  return (
    <article className="detail detail--feature" ref={ref}>
      <ReadingProgress tone="red" />

      <header className="detail-feature-head container" data-reveal>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Articles', to: '/category/articles' },
            { label: 'Essay' },
          ]}
        />
        <span className="detail-kicker detail-kicker--feature">Essay</span>
        <h1 className="detail-feature-title">{post.title}</h1>
        {post.summary && <p className="detail-feature-deck">{post.summary}</p>}
        <div className="detail-feature-byline">
          <span className="detail-feature-by">Campus Kabar</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.published_at}>{formatDate(post.published_at, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
          <span aria-hidden="true">·</span>
          <span>{readingTime(post.content)}</span>
          {postLocation(post) && (
            <>
              <span aria-hidden="true">·</span>
              <span className="post-loc">{postLocation(post)}</span>
            </>
          )}
        </div>
      </header>

      <figure className="container detail-feature-figure" data-reveal>
        <div className="detail-feature-frame">
          <img src={cover} alt={coverAlt(post)} loading="eager" decoding="async" />
        </div>
        {post.cover_image?.alt_text && <figcaption>{post.cover_image.alt_text}</figcaption>}
      </figure>

      <div className="container detail-feature-body" data-reveal>
        <TipTapRenderer content={post.content} />
        <AttachmentsSection attachments={post.attachments} />
        {post.is_preview && (
          <PreviewGate
            compact
            title="Login to read the full essay"
            copy="Guests see only a short preview. Login to read the full essay and open attachments."
            loginLabel="Login to read more"
          />
        )}
        <div className="detail-feature-end">
          <span className="detail-feature-end-mark" aria-hidden="true">
            <span />
            ◆
            <span />
          </span>
          <ShareActions />
          <Link to="/category/articles" className="detail-feature-back">
            More essays <ArrowRight />
          </Link>
        </div>
      </div>

      <RelatedPosts posts={related} category={category} title="More essays &amp; opinion" className="detail-related--feature" />
    </article>
  );
}
