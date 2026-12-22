import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getDashboard } from '../api/dashboard';
import StatusBadge from '../components/staff/StatusBadge';

const ICONS = {
  posts: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>,
  drafts: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>,
  review: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  changes: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>,
  published: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>,
  unpublished: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M4.9 4.9l14.2 14.2"/></svg>,
  categories: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>,
  media: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>,
  staff: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
};

function StatCard({ label, value, to, emphasis, icon }) {
  const body = (
    <>
      {icon && <span className="stat-card__icon">{icon}</span>}
      <span className="stat-card__body">
        <span className="stat-card__value">{value}</span>
        <span className="stat-card__label">{label}</span>
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`stat-card${emphasis ? ' stat-card--emphasis' : ''}`}>
        {body}
      </Link>
    );
  }

  return <div className={`stat-card${emphasis ? ' stat-card--emphasis' : ''}`}>{body}</div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getDashboard();
        if (!cancelled) setSummary(data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted">
            {isAdmin
              ? 'Editorial overview for the whole newsroom.'
              : 'Your drafts and submissions.'}
          </p>
        </div>
        <Link to="/admin/posts/new" className="button">New post</Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {summary && (
        <>
          <div className="stat-grid">
            <StatCard label="Total posts" value={summary.posts.total} icon={ICONS.posts} />
            <StatCard label="Drafts" value={summary.posts.draft} to="/admin/posts?status=draft" icon={ICONS.drafts} />
            <StatCard
              label="Pending review"
              value={summary.posts.pending_review}
              to={isAdmin ? '/admin/review' : '/admin/posts?status=pending_review'}
              emphasis={summary.posts.pending_review > 0}
              icon={ICONS.review}
            />
            <StatCard
              label="Changes requested"
              value={summary.posts.changes_requested}
              to="/admin/posts?status=changes_requested"
              emphasis={summary.posts.changes_requested > 0}
              icon={ICONS.changes}
            />
            <StatCard label="Published" value={summary.posts.published} icon={ICONS.published} />
            <StatCard label="Unpublished" value={summary.posts.unpublished} icon={ICONS.unpublished} />
            <StatCard label="Categories" value={summary.categories.active} to="/admin/categories" icon={ICONS.categories} />
            <StatCard label="Media files" value={summary.media.total} to="/admin/media" icon={ICONS.media} />
            {isAdmin && summary.staff && (
              <StatCard label="Active staff" value={summary.staff.active} to="/admin/staff" icon={ICONS.staff} />
            )}
          </div>

          {isAdmin && summary.posts.pending_review > 0 && (
            <div className="callout">
              <span>
                {summary.posts.pending_review} item{summary.posts.pending_review === 1 ? '' : 's'} waiting for review.
              </span>
              <Link to="/admin/review" className="button button--small">Open review queue</Link>
            </div>
          )}

          <h2>Recent activity</h2>
          {summary.recent_posts.length === 0 ? (
            <p className="text-muted">No content yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    {isAdmin && <th>Author</th>}
                    <th>Status</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recent_posts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <Link to={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                      </td>
                      {isAdmin && <td>{post.author_name || '—'}</td>}
                      <td><StatusBadge status={post.status} /></td>
                      <td>{new Date(post.updated_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
