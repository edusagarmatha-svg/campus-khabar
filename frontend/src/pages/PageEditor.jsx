import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getManagedPage,
  createPage,
  updatePage,
} from '../api/pages';
import TipTapEditor from '../editor/TipTapEditor';

const EMPTY_DOC = { type: 'doc', content: [{ type: 'paragraph' }] };

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  status: 'draft',
  show_in_footer: false,
  sort_order: '0',
};

export default function PageEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [content, setContent] = useState(EMPTY_DOC);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const page = await getManagedPage(id);
        if (cancelled) return;
        setForm({
          title: page.title || '',
          slug: page.slug || '',
          excerpt: page.excerpt || '',
          status: page.status || 'draft',
          show_in_footer: Boolean(page.show_in_footer),
          sort_order: page.sort_order ?? 0,
        });
        setContent(page.content || EMPTY_DOC);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, isEdit]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim() || null,
        content,
        status: form.status,
        show_in_footer: form.show_in_footer,
        sort_order: Number(form.sort_order) || 0,
      };
      if (form.slug.trim()) payload.slug = form.slug.trim();
      if (isEdit) {
        await updatePage(id, payload);
      } else {
        await createPage(payload);
      }
      navigate('/admin/pages');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="page-center">Loading…</div>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>{isEdit ? 'Edit page' : 'New page'}</h1>
          <p className="text-muted">
            Pages live at /pages/&lt;slug&gt; — use “privacy-policy”, “terms”, “about”, “contact”.
          </p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSave} className="editor-form">
        <div className="form-row">
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>
          <label>
            Slug
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="Auto-generated from title if blank"
            />
          </label>
        </div>
        <label>
          Excerpt
          <textarea
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            rows={2}
            maxLength={500}
            placeholder="Short summary used for SEO and listings"
          />
        </label>
        <div className="form-row">
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <label>
            Footer sort order
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
            />
          </label>
          <label className="field field--checkbox">
            <input
              type="checkbox"
              checked={form.show_in_footer}
              onChange={(e) => setForm({ ...form, show_in_footer: e.target.checked })}
            />
            <span>Show in site footer</span>
          </label>
        </div>

        <TipTapEditor content={content} onChange={setContent} />

        <div className="form-actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving…' : 'Save page'}
          </button>
          <button
            type="button"
            className="button button--text"
            onClick={() => navigate('/admin/pages')}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
