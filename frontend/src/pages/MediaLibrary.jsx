import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { listMedia, deleteMedia, updateMedia, uploadMedia, getImageDimensions } from '../api/media';

const RECOMMENDED_WIDTH = 1200;
const RECOMMENDED_HEIGHT = 675;
const MIN_WIDTH = 800;
const MIN_HEIGHT = 450;
const PAGE_SIZE = 24;

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Videos' },
  { value: 'document', label: 'Documents' },
];

export default function MediaLibrary() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mediaType, setMediaType] = useState('');
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [uploadType, setUploadType] = useState('image');
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dimensions, setDimensions] = useState(null);
  const [dimensionWarning, setDimensionWarning] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ file_name: '', alt_text: '' });
  const [editSaving, setEditSaving] = useState(false);

  const load = useCallback(async (nextPage = 1, nextType = mediaType, nextQ = q) => {
    setLoading(true);
    setError('');
    try {
      const res = await listMedia({
        page: nextPage,
        limit: PAGE_SIZE,
        media_type: nextType || undefined,
        q: nextQ || undefined,
      });
      setItems(res.data || []);
      setPagination(res.pagination || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mediaType, q]);

  useEffect(() => {
    setPage(1);
    load(1);
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => setQ(qInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [qInput]);

  async function handleFileSelect(e, type) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setDimensionWarning('');
    setUploadType(type);
    try {
      if (type === 'image') {
        const dims = await getImageDimensions(file);
        setDimensions(dims);
        if (dims.width < MIN_WIDTH || dims.height < MIN_HEIGHT) {
          setDimensionWarning(
            `Image is smaller than the recommended ${MIN_WIDTH}×${MIN_HEIGHT}px. It may appear soft.`,
          );
        }
      } else {
        setDimensions(null);
      }
      setPendingFile(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
    } catch (err) {
      setError(err.message || 'Could not read file');
    }
  }

  function cancelPending() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(null);
    setPreviewUrl('');
    setDimensions(null);
    setDimensionWarning('');
  }

  async function handleUpload() {
    if (!pendingFile) return;
    setUploading(true);
    setError('');
    try {
      await uploadMedia(pendingFile, uploadType);
      setNotice('File uploaded.');
      await load(page);
      cancelPending();
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  function openEdit(m) {
    setEditingId(m.id);
    setEditForm({ file_name: m.file_name || '', alt_text: m.alt_text || '' });
  }

  async function handleEditSave(e) {
    e.preventDefault();
    if (!editingId) return;
    setEditSaving(true);
    setError('');
    try {
      await updateMedia(editingId, {
        file_name: editForm.file_name.trim() || null,
        alt_text: editForm.alt_text.trim() || null,
      });
      setEditingId(null);
      setNotice('Media updated.');
      await load(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this media?')) return;
    try {
      await deleteMedia(id);
      setItems((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  const totalPages = Math.max(1, Math.ceil((pagination.total || 0) / (pagination.limit || PAGE_SIZE)));
  const canManage = (m) => user?.role === 'admin' || m.uploaded_by === user?.id;

  if (loading && items.length === 0) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Media</h1>
          <p className="text-muted">Upload and manage images, videos and files for the newsroom.</p>
        </div>
      </div>

      <p className="text-muted" style={{ margin: '0 0 var(--space-3)', fontSize: '0.85rem' }}>
        Recommended image size: {RECOMMENDED_WIDTH}×{RECOMMENDED_HEIGHT}px (16:9). Minimum {MIN_WIDTH}×{MIN_HEIGHT}px. Preferred formats: WebP, JPEG.
      </p>
      <div className="toolbar">
        <label className="button">
          {uploading ? 'Uploading…' : 'Upload image'}
          <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect(e, 'image')} disabled={uploading} />
        </label>
        <label className="button">
          {uploading ? 'Uploading…' : 'Upload video'}
          <input type="file" accept="video/*" hidden onChange={(e) => handleFileSelect(e, 'video')} disabled={uploading} />
        </label>
        <label className="button">
          {uploading ? 'Uploading…' : 'Upload document'}
          <input type="file" accept="application/pdf" hidden onChange={(e) => handleFileSelect(e, 'document')} disabled={uploading} />
        </label>
        <label className="field field--inline">
          <span>Type</span>
          <select value={mediaType} onChange={(e) => setMediaType(e.target.value)}>
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="field field--inline">
          <span>Search</span>
          <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="File name or alt text" />
        </label>
      </div>
      {pendingFile && previewUrl && (
        <div className="media-preview" style={{ margin: 'var(--space-3) 0', padding: 'var(--space-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg)' }}>
          {uploadType === 'image' ? (
            <img src={previewUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: 240, objectFit: 'contain', display: 'block', margin: '0 auto' }} />
          ) : uploadType === 'video' ? (
            <video src={previewUrl} controls style={{ maxWidth: '100%', maxHeight: 240, display: 'block', margin: '0 auto' }} />
          ) : (
            <p>{pendingFile.name}</p>
          )}
          {dimensions && (
            <p style={{ margin: 'var(--space-2) 0 0', fontSize: '0.85rem', color: 'var(--muted)' }}>
              Dimensions: {dimensions.width}×{dimensions.height}px
            </p>
          )}
          {dimensionWarning && <p className="error-text" style={{ marginTop: 'var(--space-1)' }}>{dimensionWarning}</p>}
          <div className="form-actions" style={{ marginTop: 'var(--space-3)' }}>
            <button type="button" className="button" onClick={handleUpload} disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
            <button type="button" className="button button--text" onClick={cancelPending} disabled={uploading}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && <p className="error-text">{error}</p>}
      {notice && <p className="success-text">{notice}</p>}
      {items.length === 0 ? (
        <div className="empty-state">
          <p>{q || mediaType ? 'No media matches this filter.' : 'No media uploaded yet.'}</p>
          {!q && !mediaType && (
            <span className="text-muted">Use the buttons above to add your first file.</span>
          )}
        </div>
      ) : (
        <>
          <div className="media-grid">
            {items.map((m) => (
              <div key={m.id} className="media-card">
                {m.media_type === 'image' ? (
                  <div className="media-card__media">
                    <img src={m.file_url} alt={m.alt_text || m.file_name} />
                  </div>
                ) : m.media_type === 'video' ? (
                  <div className="media-card__media">
                    <video src={m.file_url} muted preload="metadata" playsInline />
                  </div>
                ) : (
                  <span>{m.file_name}</span>
                )}
                <div className="media-meta">
                  <span title={m.alt_text || ''}>{m.file_name}</span>
                  {canManage(m) && (
                    <span className="row-actions">
                      <button
                        type="button"
                        className="button button--small button--secondary"
                        onClick={() => (editingId === m.id ? setEditingId(null) : openEdit(m))}
                      >
                        {editingId === m.id ? 'Close' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        className="button button--small button--danger"
                        onClick={() => handleDelete(m.id)}
                      >
                        Delete
                      </button>
                    </span>
                  )}
                </div>
                {editingId === m.id && canManage(m) && (
                  <form className="media-edit-form" onSubmit={handleEditSave}>
                    <label>
                      File name
                      <input
                        value={editForm.file_name}
                        onChange={(e) => setEditForm({ ...editForm, file_name: e.target.value })}
                        maxLength={255}
                      />
                    </label>
                    <label>
                      Alt text
                      <input
                        value={editForm.alt_text}
                        onChange={(e) => setEditForm({ ...editForm, alt_text: e.target.value })}
                        maxLength={255}
                        placeholder="Describe the image for screen readers"
                      />
                    </label>
                    <div className="form-actions">
                      <button type="submit" className="button button--small" disabled={editSaving}>
                        {editSaving ? 'Saving…' : 'Save'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
          <div className="pagination">
            {page > 1 && (
              <button type="button" className="button button--secondary button--small" onClick={() => { setPage(page - 1); load(page - 1); }}>
                Prev
              </button>
            )}
            <span>Page {page} of {totalPages} · {pagination.total || 0} files</span>
            {page < totalPages && (
              <button type="button" className="button button--secondary button--small" onClick={() => { setPage(page + 1); load(page + 1); }}>
                Next
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
