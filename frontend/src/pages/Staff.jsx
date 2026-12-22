import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { listUsers, createUser, updateUser, deleteUser } from '../api/users';
import PasswordInput from '../components/forms/PasswordInput';

const TABS = [
  { value: 'staff', label: 'Staff', roles: ['admin', 'editor'] },
  { value: 'readers', label: 'Readers', roles: ['reader'] },
  { value: 'all', label: 'All', roles: null },
];

export default function Staff() {
  const { user } = useAuth();
  const [tab, setTab] = useState('staff');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', password: '' });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  async function load(nextTab = tab) {
    setLoading(true);
    setError('');
    try {
      const roles = TABS.find((t) => t.value === nextTab)?.roles;
      // The API filters one role at a time; "staff" is admin+editor so we
      // fetch both and merge client-side.
      if (roles && roles.length > 1) {
        const [admins, editors] = await Promise.all([
          listUsers({ role: 'admin', limit: 100 }),
          listUsers({ role: 'editor', limit: 100 }),
        ]);
        setItems([...(admins.data || []), ...(editors.data || [])]);
      } else {
        const res = await listUsers({ role: roles?.[0], limit: 100 });
        setItems(res.data || []);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(tab); }, [tab]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createUser(form);
      setForm({ name: '', email: '', password: '', role: 'editor' });
      setNotice('Staff account created.');
      await load(tab);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item) {
    setEditing(item);
    setEditForm({ name: item.name || '', email: item.email || '', password: '' });
    setEditError('');
  }

  async function handleEdit(e) {
    e.preventDefault();
    setEditSaving(true);
    setEditError('');
    try {
      const payload = { name: editForm.name, email: editForm.email };
      if (editForm.password !== '') payload.password = editForm.password;
      await updateUser(editing.id, payload);
      setEditing(null);
      await load(tab);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function toggleActive(item) {
    try {
      await updateUser(item.id, { is_active: !item.is_active });
      await load(tab);
    } catch (e) {
      setError(e.message);
    }
  }

  async function changeRole(item, role) {
    try {
      await updateUser(item.id, { role });
      await load(tab);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete ${item.name} (${item.email})? This cannot be undone.`)) return;
    setError('');
    setNotice('');
    try {
      await deleteUser(item.id);
      setNotice(`${item.name} deleted.`);
      await load(tab);
    } catch (e) {
      setError(e.message);
    }
  }

  const isReaderTab = tab === 'readers';

  if (loading) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Users</h1>
          <p className="text-muted">
            Staff can publish content. Readers are public sign-up accounts — you can
            deactivate or delete them here.
          </p>
        </div>
      </div>

      <div className="toolbar">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`button button--small ${tab === t.value ? '' : 'button--secondary'}`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}
      {notice && <p className="success-text">{notice}</p>}

      {!isReaderTab && (
        <form onSubmit={handleCreate} className="editor-form">
          <h2>Add staff</h2>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password
            <PasswordInput
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          <label>Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Creating…' : 'Create account'}
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <p>{isReaderTab ? 'No reader accounts yet.' : 'No accounts in this view.'}</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="cell-title">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.role === 'reader' ? (
                      <span className="badge badge--muted">Reader</span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value)}
                        disabled={u.id === user?.id}
                      >
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge--success' : 'badge--muted'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="row-actions">
                    {!isReaderTab && (
                      <button
                        type="button"
                        className="button button--small button--secondary"
                        onClick={() => openEdit(u)}
                      >
                        Edit
                      </button>
                    )}
                    <button
                      type="button"
                      className={`button button--small ${u.is_active ? 'button--secondary' : ''}`}
                      onClick={() => toggleActive(u)}
                      disabled={u.id === user?.id}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    {u.id !== user?.id && (
                      <button
                        type="button"
                        className="button button--small button--danger"
                        onClick={() => handleDelete(u)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="edit-user-title">Edit {editing.name}</h3>
              <button type="button" className="button button--text" onClick={() => setEditing(null)}>
                Close
              </button>
            </div>
            <form onSubmit={handleEdit} className="editor-form">
              <label>
                Name
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  required
                />
              </label>
              <label>
                New password
                <PasswordInput
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  autoComplete="new-password"
                  minLength={12}
                  placeholder="Leave blank to keep current password"
                />
              </label>
              <p className="text-muted">
                Leave the password blank to keep the current one. New passwords must be at least 12 characters.
              </p>
              {editError && <p className="error-text">{editError}</p>}
              <div className="form-actions">
                <button type="submit" className="button" disabled={editSaving}>
                  {editSaving ? 'Saving…' : 'Save changes'}
                </button>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setEditing(null)}
                  disabled={editSaving}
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
