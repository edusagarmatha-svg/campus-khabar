import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  listManagedPosts,
  deletePost,
  submitReview,
  approvePost,
  requestChanges,
} from '../api/posts';
import { listCategories } from '../api/categories';
import StatusBadge from '../components/staff/StatusBadge';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending_review', label: 'Pending review' },
  { value: 'changes_requested', label: 'Changes requested' },
  { value: 'published', label: 'Published' },
  { value: 'unpublished', label: 'Unpublished' },
];

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'news', label: 'News' },
  { value: 'article', label: 'Articles' },
  { value: 'notice', label: 'Notices' },
  { value: 'announcement', label: 'Announcements' },
];

const FEATURED_OPTIONS = [
  { value: '', label: 'Featured: all' },
  { value: 'true', label: 'Featured only' },
  { value: 'false', label: 'Not featured' },
];

const EDITABLE_STATUSES = ['draft', 'changes_requested'];

export default function PostsList() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [postType, setPostType] = useState(searchParams.get('type') || '');
  const [categoryId, setCategoryId] = useState('');
  const [featured, setFeatured] = useState('');
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [qInput, setQInput] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [feedback, setFeedback] = useState('');

  const filters = { status, postType, categoryId, featured, q };

  const load = useCallback(async (page = 1, next = filters) => {
    setLoading(true);
    setError('');
    try {
      const res = await listManagedPosts({
        page,
        limit: 20,
        status: next.status || undefined,
        post_type: next.postType || undefined,
        category: next.categoryId || undefined,
        featured: next.featured || undefined,
        q: next.q || undefined,
      });
      setItems(res.data || []);
      setPagination(res.pagination || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, postType, categoryId, featured, q]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cats = await listCategories({ all: isAdmin });
        if (!cancelled) setCategories(cats || []);
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => { cancelled = true; };
  }, [isAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => setQ(qInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [qInput]);

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, postType, categoryId, featured, q]);

  function handleTypeTab(value) {
    setPostType(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('type', value); else next.delete('type');
    setSearchParams(next);
  }

  function handleStatusChange(value) {
    setStatus(value);
    if (value) setSearchParams({ status: value });
    else setSearchParams({});
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this post?')) return;
    setError('');
    setNotice('');
    try {
      await deletePost(id);
      setNotice('Post deleted.');
      await load(pagination.page || 1);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSubmitReview(item) {
    setBusyId(item.id);
    setError('');
    setNotice('');
    try {
      await submitReview(item.id);
      setNotice(`“${item.title}” submitted for review.`);
      await load(pagination.page || 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleApprove(item) {
    setBusyId(item.id);
    setError('');
    setNotice('');
    try {
      await approvePost(item.id);
      setNotice(`“${item.title}” published.`);
      await load(pagination.page || 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRequestChanges(e) {
    e.preventDefault();
    if (!feedbackFor) return;
    if (!feedback.trim()) {
      setError('Feedback is required when requesting changes.');
      return;
    }
    setBusyId(feedbackFor.id);
    setError('');
    setNotice('');
    try {
      await requestChanges(feedbackFor.id, feedback.trim());
      setNotice(`Changes requested for “${feedbackFor.title}”.`);
      setFeedbackFor(null);
      setFeedback('');
      await load(pagination.page || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Posts</h1>
          <p className="text-muted">
            {isAdmin
              ? 'Manage every post and review editor submissions.'
              : 'Draft, submit for review, and revise your returned posts.'}
          </p>
        </div>
        <Link to={postType ? `/admin/posts/new?type=${postType}` : '/admin/posts/new'} className="button">
          New {postType ? TYPE_TABS.find((t) => t.value === postType)?.label.replace(/s$/, '') : 'post'}
        </Link>
      </div>

      <div className="toolbar">
        {TYPE_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`button button--small ${postType === t.value ? '' : 'button--secondary'}`}
            onClick={() => handleTypeTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <label className="field field--inline">
          <span>Status</span>
          <select value={status} onChange={(e) => handleStatusChange(e.target.value)}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className="field field--inline">
          <span>Category</span>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="field field--inline">
          <span>Featured</span>
          <select value={featured} onChange={(e) => setFeatured(e.target.value)}>
            {FEATURED_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className="field field--inline">
          <span>Search</span>
          <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search titles" />
        </label>
      </div>

      {error && <p className="error-text">{error}</p>}
      {notice && <p className="success-text">{notice}</p>}

      {loading ? (
        <div className="page-center">Loading…</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>{status || postType || categoryId || featured || q ? 'No posts match this filter.' : 'No posts yet.'}</p>
          <Link to="/admin/posts/new" className="button button--secondary">Create the first post</Link>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                {isAdmin && <th>Author</th>}
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const isOwner = Number(p.author_id) === Number(user?.id);
                const canManage = isAdmin || isOwner;
                const canEdit = canManage && (isAdmin || EDITABLE_STATUSES.includes(p.status) || p.status === 'published');
                const busy = busyId === p.id;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="cell-title">
                        {p.title}
                        {p.is_featured && <span className="badge badge--featured">Featured</span>}
                        {p.published_at && new Date(p.published_at) > new Date() && (
                          <span className="badge badge--scheduled">Scheduled</span>
                        )}
                        {p.expires_at && new Date(p.expires_at) <= new Date() && p.status === 'published' && (
                          <span className="badge badge--muted">Expired</span>
                        )}
                      </div>
                      {p.status === 'changes_requested' && p.review_feedback && (
                        <div className="cell-feedback">Feedback: {p.review_feedback}</div>
                      )}
                    </td>
                    <td><StatusBadge status={p.status} /></td>
                    {isAdmin && <td>{p.author?.name || '—'}</td>}
                    <td>{new Date(p.updated_at).toLocaleString()}</td>
                    <td className="row-actions">
                      {p.status === 'published' && (
                        <Link to={`/posts/${p.slug}`} className="button button--small button--text">
                          View
                        </Link>
                      )}
                      {canEdit && (
                        <Link to={`/admin/posts/${p.id}/edit`} className="button button--small button--secondary">
                          {isAdmin ? 'Edit' : p.status === 'published' ? 'Propose changes' : 'Edit'}
                        </Link>
                      )}
                      {canManage && EDITABLE_STATUSES.includes(p.status) && (
                        <button
                          type="button"
                          className="button button--small"
                          disabled={busy}
                          onClick={() => handleSubmitReview(p)}
                        >
                          Submit for review
                        </button>
                      )}
                      {isAdmin && p.status === 'pending_review' && (
                        <>
                          <button
                            type="button"
                            className="button button--small"
                            disabled={busy}
                            onClick={() => handleApprove(p)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="button button--small button--secondary"
                            disabled={busy}
                            onClick={() => { setFeedbackFor(p); setFeedback(''); setError(''); }}
                          >
                            Request changes
                          </button>
                        </>
                      )}
                      {canManage && (
                        <button
                          type="button"
                          className="button button--small button--danger"
                          onClick={() => handleDelete(p.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {feedbackFor && (
        <form className="feedback-form" onSubmit={handleRequestChanges}>
          <h3>Request changes for “{feedbackFor.title}”</h3>
          <label>
            Feedback for the editor
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              maxLength={4000}
              required
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="button" disabled={busyId !== null}>Send back to editor</button>
            <button
              type="button"
              className="button button--text"
              onClick={() => { setFeedbackFor(null); setFeedback(''); }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="pagination">
        {pagination.page > 1 && (
          <button type="button" className="button button--secondary button--small" onClick={() => load(pagination.page - 1)}>
            Prev
          </button>
        )}
        <span>Page {pagination.page || 1}</span>
        {pagination.page < Math.ceil((pagination.total || 0) / (pagination.limit || 20)) && (
          <button type="button" className="button button--secondary button--small" onClick={() => load(pagination.page + 1)}>
            Next
          </button>
        )}
      </div>
    </section>
  );
}
