import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listManagedPages, deletePage } from '../api/pages';

function StatusPill({ status }) {
  return (
    <span className={`badge ${status === 'published' ? 'badge--success' : 'badge--muted'}`}>
      {status === 'published' ? 'Published' : 'Draft'}
    </span>
  );
}

export default function Pages() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setItems(await listManagedPages());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(page) {
    if (!window.confirm(`Delete "${page.title}"? This cannot be undone.`)) return;
    try {
      await deletePage(page.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Pages</h1>
          <p className="text-muted">
            Static site pages — Privacy Policy, Terms, About, Contact. Mark a page
            "show in footer" to link it from the site footer.
          </p>
        </div>
        <Link to="/admin/pages/new" className="button">New page</Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {items.length === 0 ? (
        <div className="empty-state">
          <p>No pages yet.</p>
          <Link to="/admin/pages/new" className="button button--secondary">Create your first page</Link>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Footer</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="cell-title">{p.title}</td>
                  <td>{p.slug}</td>
                  <td><StatusPill status={p.status} /></td>
                  <td>{p.show_in_footer ? <span className="badge badge--info">In footer</span> : '—'}</td>
                  <td>{new Date(p.updated_at).toLocaleString()}</td>
                  <td className="row-actions">
                    {p.status === 'published' && (
                      <Link to={`/pages/${p.slug}`} className="button button--small button--text">
                        View
                      </Link>
                    )}
                    <Link to={`/admin/pages/${p.id}/edit`} className="button button--small button--secondary">
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="button button--small button--danger"
                      onClick={() => handleDelete(p)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
