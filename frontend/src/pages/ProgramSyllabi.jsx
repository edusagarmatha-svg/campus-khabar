import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  getProgram,
  listSyllabi,
  createSyllabus,
  updateSyllabus,
  deleteSyllabus,
} from '../api/programs';
import { uploadMedia } from '../api/media';

const EMPTY_FORM = { semester_label: '', title: '', sort_order: '0' };

export default function ProgramSyllabi() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [program, setProgram] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editFile, setEditFile] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [p, s] = await Promise.all([getProgram(id), listSyllabi(id)]);
      setProgram(p);
      setItems(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.semester_label.trim()) return;
    setSaving(true);
    setFormError('');
    try {
      let mediaId = null;
      if (file) {
        const media = await uploadMedia(file, 'document');
        mediaId = media.id;
      }
      await createSyllabus(id, {
        semester_label: form.semester_label.trim(),
        title: form.title.trim() || null,
        media_id: mediaId,
        sort_order: Number(form.sort_order) || 0,
      });
      setForm(EMPTY_FORM);
      setFile(null);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(s) {
    setEditing(s);
    setEditForm({
      semester_label: s.semester_label || '',
      title: s.title || '',
      sort_order: s.sort_order ?? 0,
    });
    setEditFile(null);
    setEditError('');
  }

  async function handleEdit(e) {
    e.preventDefault();
    setEditSaving(true);
    setEditError('');
    try {
      const payload = {
        semester_label: editForm.semester_label.trim(),
        title: editForm.title.trim() || null,
        sort_order: Number(editForm.sort_order) || 0,
      };
      if (editFile) {
        const media = await uploadMedia(editFile, 'document');
        payload.media_id = media.id;
      }
      await updateSyllabus(editing.id, payload);
      setEditing(null);
      await load();
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDelete(s) {
    if (!window.confirm(`Delete the "${s.semester_label}" syllabus entry?`)) return;
    try {
      await deleteSyllabus(s.id);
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
          <h1>{program ? program.name : 'Program'}</h1>
          <p className="text-muted">
            Semester-wise syllabi for this program.{' '}
            <Link to="/admin/programs">Back to programs</Link>
          </p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {isAdmin && (
        <form onSubmit={handleAdd} className="editor-form">
          <h2>Add syllabus</h2>
          <div className="form-row">
            <label>
              Semester
              <input
                value={form.semester_label}
                onChange={(e) => setForm({ ...form, semester_label: e.target.value })}
                placeholder="e.g. 1st Semester"
                required
              />
            </label>
            <label>
              Title (optional)
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. BBA Syllabus 2081"
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Syllabus PDF
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
            <label>
              Sort order
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              />
            </label>
          </div>
          {file && <p className="text-muted">Selected: {file.name} ({Math.ceil(file.size / 1024)} KB)</p>}
          {formError && <p className="error-text">{formError}</p>}
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Add syllabus'}
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <p>No syllabi for this program yet.</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Semester</th>
                <th>Title</th>
                <th>File</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td className="cell-title">{s.semester_label}</td>
                  <td>{s.title || '—'}</td>
                  <td>
                    {s.media && s.media.file_url ? (
                      <a href={s.media.file_url} target="_blank" rel="noreferrer">
                        {s.media.file_name || 'Download PDF'}
                      </a>
                    ) : (
                      <span className="text-muted">No file</span>
                    )}
                  </td>
                  <td className="row-actions">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="button button--small button--secondary"
                          onClick={() => openEdit(s)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="button button--small button--danger"
                          onClick={() => handleDelete(s)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="syllabus-edit-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="syllabus-edit-title">Edit {editing.semester_label}</h3>
              <button type="button" className="button button--text" onClick={() => setEditing(null)}>
                Close
              </button>
            </div>
            <form onSubmit={handleEdit} className="editor-form">
              <label>
                Semester
                <input
                  value={editForm.semester_label}
                  onChange={(e) => setEditForm({ ...editForm, semester_label: e.target.value })}
                  required
                />
              </label>
              <label>
                Title
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                />
              </label>
              <label>
                Sort order
                <input
                  type="number"
                  value={editForm.sort_order}
                  onChange={(e) => setEditForm({ ...editForm, sort_order: e.target.value })}
                />
              </label>
              <label>
                Replace PDF (optional)
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                />
              </label>
              {editFile && (
                <p className="text-muted">Selected: {editFile.name} ({Math.ceil(editFile.size / 1024)} KB)</p>
              )}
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
