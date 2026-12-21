import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Breadcrumbs,
  CategoryPagination,
  formatDate,
  postCover,
} from '../editorial';
import useReveal from '../../../hooks/useReveal';

export default function DefaultCategory({
  category,
  posts,
  page,
  totalPages,
  onPageChange,
  slug,
  isGuest = false,
  previewGate = null,
}) {
  const ref = useReveal(`default-${slug}-${posts.length}-${page}`);

  return (
    <div className="cat-default" ref={ref}>
      <header className="cat-default-mast">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: category?.name || slug }]} />
          <h1>{category?.name || slug}</h1>
          <p>{category?.description || `Stories filed under ${category?.name || slug}.`}</p>
        </div>
      </header>

      <div className="container cat-default-body">
        {posts.length === 0 ? (
          <div className="cat-empty" data-reveal>
            <span className="cat-empty-kicker">Section</span>
            <h2>Nothing here yet.</h2>
            <p>Stories published to this section will appear here.</p>
            <Link to="/" className="cat-btn cat-btn--ink">
              Back to home <ArrowRight />
            </Link>
          </div>
        ) : (
          <div className="cat-default-grid">
            {posts.map((post, i) => (
              <article
                key={post.id}
                className="cat-default-card"
                data-reveal
                style={{ '--reveal-delay': `${i * 60}ms` }}
              >
                <Link to={`/posts/${post.slug}`} className="cat-default-media" tabIndex={-1} aria-hidden="true">
                  <img src={postCover(post, slug)} alt="" loading="lazy" decoding="async" />
                </Link>
                <div className="cat-default-copy">
                  <h2>
                    <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.summary && <p>{post.summary}</p>}
                  <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                </div>
              </article>
            ))}
          </div>
        )}

        {isGuest ? (
          previewGate
        ) : (
          <CategoryPagination page={page} totalPages={totalPages} onChange={onPageChange} />
        )}
      </div>
    </div>
  );
}
