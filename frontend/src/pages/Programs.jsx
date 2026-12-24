import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  listPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
} from '../api/programs';

const EMPTY_FORM = {
  name: '',
  faculty: '',
  code: '',
  level: '',
  program_type: '',
  duration_type: '',
  duration_years: '',
  start_date: '',
  end_date: '',
  status: 'active',
  sort_order: '0',
};

const LEVELS = ['Bachelor', 'Master', 'PGD', 'PhD', 'Certificate', 'Other'];
const DURATION_TYPES = [
  { value: 'semester', label: 'Semester' },
  { value: 'annual', label: 'Annual' },
];
const STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'phased_out', label: 'Phase Out' },
];

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'phased_out', label: 'Phased Out' },
];

function toPayload(form) {
  const payload = {
    name: form.name.trim(),
    faculty: form.faculty.trim() || null,
    code: form.code.trim() || null,
    level: form.level.trim() || null,
    program_type: form.program_type.trim() || null,
    duration_type: form.duration_type || null,
    duration_years: form.duration_years === '' ? null : Number(form.duration_years),
    start_date: form.start_date || null,
    end_date: form.end_date || null,
    status: form.status,
    sort_order: Number(form.sort_order) || 0,
  };
  return payload;
}

function formFromProgram(p) {
  return {
    name: p.name || '',
    faculty: p.faculty || '',
    code: p.code || '',
    level: p.level || '',
    program_type: p.program_type || '',
    duration_type: p.duration_type || '',
    duration_years: p.duration_years ?? '',
    start_date: p.start_date ? String(p.start_date).slice(0, 10) : '',
    end_date: p.end_date ? String(p.end_date).slice(0, 10) : '',
    status: p.status || 'active',
    sort_order: p.sort_order ?? 0,
  };
}

function statusBadge(status) {
  if (status === 'phased_out') return <span className="badge badge--warning">Phase Out</span>;
  return <span className="badge badge--success">Active</span>;
}

export default function Programs() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | program
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusTab, setStatusTab] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setItems(await listPrograms({ all: isAdmin }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing('new');
    setForm(EMPTY_FORM);
    setFormError('');
  }

  function openEdit(program) {
    setEditing(program);
    setForm(formFromProgram(program));
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = toPayload(form);
      if (editing === 'new') {
        await createProgram(payload);
      } else {
        await updateProgram(editing.id, payload);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(program) {
    if (!window.confirm(`Delete "${program.name}"? This cannot be undone.`)) return;
    try {
      await deleteProgram(program.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }


  const filteredItems = items.filter((p) => !statusTab || (p.status || 'active') === statusTab);
  if (loading) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Programs</h1>
          <p className="text-muted">
            Manage the academic program catalog and each program's semester syllabi.
          </p>
        </div>
        {isAdmin && (
          <button type="button" className="button" onClick={openCreate}>
            Add program
          </button>
        )}
      </div>

      <div className="toolbar">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`button button--small ${statusTab === t.value ? '' : 'button--secondary'}`}
            onClick={() => setStatusTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <p>{statusTab ? 'No programs with this status.' : 'No programs yet.'}</p>
          {isAdmin && !statusTab && <span className="text-muted">Add one to get started.</span>}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Faculty</th>
                <th>Code</th>
                <th>Level</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Syllabi</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((p) => (
                <tr key={p.id}>
                  <td className="cell-title">{p.name}</td>
                  <td>{p.faculty || '—'}</td>
                  <td>{p.code || '—'}</td>
                  <td>{p.level || '—'}</td>
                  <td>{p.program_type || '—'}</td>
                  <td>
                    {p.duration_years
                      ? `${p.duration_years} ${p.duration_type === 'semester' ? 'sem' : 'yr'}${p.duration_years > 1 ? 's' : ''}${p.duration_type ? ` (${p.duration_type})` : ''}`
                      : '—'}
                  </td>
                  <td>{statusBadge(p.status)}</td>
                  <td>{p.syllabus_count ?? 0}</td>
                  <td className="row-actions">
                    <Link
                      to={`/admin/programs/${p.id}/syllabi`}
                      className="button button--small button--secondary"
                    >
                      Syllabi
                    </Link>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="button button--small button--secondary"
                          onClick={() => openEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="button button--small button--danger"
                          onClick={() => handleDelete(p)}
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
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="program-form-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="program-form-title">
                {editing === 'new' ? 'Add program' : `Edit ${editing.name}`}
              </h3>
              <button type="button" className="button button--text" onClick={() => setEditing(null)}>
                Close
              </button>
            </div>
            <form onSubmit={handleSubmit} className="editor-form">
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Faculty
                <input
                  value={form.faculty}
                  onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                  placeholder="e.g. Faculty of Management"
                  list="program-faculties"
                />
                <datalist id="program-faculties">
                  {[...new Set(items.map((p) => p.faculty).filter(Boolean))].map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </label>
              <div className="form-row">
                <label>
                  Code
                  <input
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. B3"
                  />
                </label>
                <label>
                  Level
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                  >
                    <option value="">—</option>
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Program type
                <input
                  value={form.program_type}
                  onChange={(e) => setForm({ ...form, program_type: e.target.value })}
                  placeholder="e.g. Self Sustain, UGC Autonomous"
                />
              </label>
              <div className="form-row">
                <label>
                  Duration type
                  <select
                    value={form.duration_type}
                    onChange={(e) => setForm({ ...form, duration_type: e.target.value })}
                  >
                    <option value="">—</option>
                    {DURATION_TYPES.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Duration (years)
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={form.duration_years}
                    onChange={(e) => setForm({ ...form, duration_years: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Start date
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  />
                </label>
                <label>
                  End date
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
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
              {formError && <p className="error-text">{formError}</p>}
              <div className="form-actions">
                <button type="submit" className="button" disabled={saving}>
                  {saving ? 'Saving…' : 'Save program'}
                </button>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setEditing(null)}
                  disabled={saving}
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
