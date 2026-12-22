import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';

const EMPTY_FORM = { name: '', description: '', sort_order: '0' };

function formFromCategory(c) {
  return {
    name: c.name || '',
    description: c.description || '',
    sort_order: c.sort_order ?? 0,
  };
}

export default function Categories() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formSaving, setFormSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setItems(await listCategories({ all: isAdmin }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await createCategory({ name: name.trim() });
      setName('');
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item) {
    setEditing(item);
    setForm(formFromCategory(item));
    setFormError('');
  }

  async function handleEdit(e) {
    e.preventDefault();
    setFormSaving(true);
    setFormError('');
    try {
      await updateCategory(editing.id, {
        name: form.name.trim(),
        description: form.description.trim() || null,
        sort_order: Number(form.sort_order) || 0,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormSaving(false);
    }
  }

  async function handleToggle(item) {
    try {
      await updateCategory(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category?')) return;
    try {
      await deleteCategory(id);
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
          <h1>Categories</h1>
          <p className="text-muted">
            {isAdmin
              ? 'Organise the newsroom taxonomy. Sort order controls the header navigation.'
              : 'Browse the categories used across the newsroom.'}
          </p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {isAdmin && (
        <form onSubmit={handleCreate} className="inline-form">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" />
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Adding…' : 'Add category'}
          </button>
        </form>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <p>No categories yet.</p>
          {isAdmin && (
            <span className="text-muted">Create one above to get started.</span>
          )}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Sort</th>
                <th>Active</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="cell-title">
                    {c.name}
                    {c.description && <div className="cell-feedback">{c.description}</div>}
                  </td>
                  <td>{c.slug}</td>
                  <td>{c.sort_order ?? 0}</td>
                  <td>
                    <span className={`badge ${c.is_active ? 'badge--success' : 'badge--muted'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="row-actions">
                      <button
                        type="button"
                        className="button button--small button--secondary"
                        onClick={() => openEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button button--small button--secondary"
                        onClick={() => handleToggle(c)}
                      >
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="button button--small button--danger"
                        onClick={() => handleDelete(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="category-form-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="category-form-title">Edit {editing.name}</h3>
              <button type="button" className="button button--text" onClick={() => setEditing(null)}>
                Close
              </button>
            </div>
            <form onSubmit={handleEdit} className="editor-form">
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  maxLength={500}
                  placeholder="Shown on category pages and used for context"
                />
              </label>
              <label>
                Sort order
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                />
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                  Lower numbers appear first in the site navigation.
                </span>
              </label>
              {formError && <p className="error-text">{formError}</p>}
              <div className="form-actions">
                <button type="submit" className="button" disabled={formSaving}>
                  {formSaving ? 'Saving…' : 'Save changes'}
                </button>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setEditing(null)}
                  disabled={formSaving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
