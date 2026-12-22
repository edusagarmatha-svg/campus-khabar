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
  newPost: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>,
  newPage: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 12v6M9 15h6"/></svg>,
  upload: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>,
  reviewQ: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  settings: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
};

const PIPELINE = [
  { key: 'published', label: 'Published', color: '#2e9e5b' },
  { key: 'pending_review', label: 'Pending review', color: '#d99a16' },
  { key: 'changes_requested', label: 'Changes requested', color: '#d64545' },
  { key: 'draft', label: 'Drafts', color: '#8fa0bd' },
  { key: 'unpublished', label: 'Unpublished', color: '#b9c4d6' },
];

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

function QuickAction({ to, icon, title, hint }) {
  return (
    <Link to={to} className="dash-action">
      {icon}
      <span>
        {title}
        <small>{hint}</small>
      </span>
    </Link>
  );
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

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const posts = summary?.posts || {};
  const pipelineTotal = PIPELINE.reduce((sum, s) => sum + (posts[s.key] || 0), 0);

  return (
    <section>
      <div className="dash-header">
        <div>
          <h1>Good day, {user?.name?.split(' ')[0] || 'there'}</h1>
          <span className="dash-date">{today}</span>
        </div>
        <Link to="/admin/posts/new" className="button">
          {ICONS.newPost}
          New post
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {summary && (
        <>
          <div className="stat-grid">
            <StatCard label="Total posts" value={posts.total || 0} icon={ICONS.posts} />
            <StatCard label="Drafts" value={posts.draft || 0} to="/admin/posts?status=draft" icon={ICONS.drafts} />
            <StatCard
              label="Pending review"
              value={posts.pending_review || 0}
              to={isAdmin ? '/admin/review' : '/admin/posts?status=pending_review'}
              emphasis={(posts.pending_review || 0) > 0}
              icon={ICONS.review}
            />
            <StatCard
              label="Changes requested"
              value={posts.changes_requested || 0}
              to="/admin/posts?status=changes_requested"
              emphasis={(posts.changes_requested || 0) > 0}
              icon={ICONS.changes}
            />
            <StatCard label="Published" value={posts.published || 0} icon={ICONS.published} />
            <StatCard label="Unpublished" value={posts.unpublished || 0} icon={ICONS.unpublished} />
            <StatCard label="Categories" value={summary.categories.active} to="/admin/categories" icon={ICONS.categories} />
            <StatCard label="Media files" value={summary.media.total} to="/admin/media" icon={ICONS.media} />
            {isAdmin && summary.staff && (
              <StatCard label="Active staff" value={summary.staff.active} to="/admin/staff" icon={ICONS.staff} />
            )}
          </div>

          <div className="dash-grid">
            <div className="dash-card">
              <h2 className="dash-card__title">Editorial pipeline</h2>
              {pipelineTotal === 0 ? (
                <p className="text-muted">No posts yet — write the first one.</p>
              ) : (
                <>
                  <div className="dash-pipeline" role="img" aria-label="Posts by status">
                    {PIPELINE.map((s) => {
                      const n = posts[s.key] || 0;
                      if (!n) return null;
                      return <span key={s.key} style={{ width: `${(n / pipelineTotal) * 100}%`, background: s.color }} />;
                    })}
                  </div>
                  <ul className="dash-legend">
                    {PIPELINE.map((s) => (
                      <li key={s.key}>
                        <span className="dot" style={{ background: s.color }} />
                        {s.label}
                        <span className="count">{posts[s.key] || 0}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="dash-card">
              <h2 className="dash-card__title">Quick actions</h2>
              <div className="dash-actions">
                <QuickAction to="/admin/posts/new" icon={ICONS.newPost} title="New post" hint="Write a news story or article" />
                {isAdmin && (
                  <QuickAction to="/admin/pages/new" icon={ICONS.newPage} title="New page" hint="Privacy, Terms, About, Contact" />
                )}
                <QuickAction to="/admin/media" icon={ICONS.upload} title="Upload media" hint="Images, video and documents" />
                {isAdmin && (
                  <QuickAction to="/admin/review" icon={ICONS.reviewQ} title="Review queue" hint="Approve or return submissions" />
                )}
                {isAdmin && (
                  <QuickAction to="/admin/settings" icon={ICONS.settings} title="Site settings" hint="Name, tagline, contact details" />
                )}
              </div>
            </div>
          </div>

          {isAdmin && (posts.pending_review || 0) > 0 && (
            <div className="callout">
              <span>
                {posts.pending_review} item{posts.pending_review === 1 ? '' : 's'} waiting for review.
              </span>
              <Link to="/admin/review" className="button button--small">Open review queue</Link>
            </div>
          )}

          <div className="dash-card dash-activity">
            <h2 className="dash-card__title">Recent activity</h2>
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
          </div>
        </>
      )}
    </section>
  );
}
