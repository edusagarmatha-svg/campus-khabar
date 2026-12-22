import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../api/settings';

const FIELDS = [
  { key: 'site_name', label: 'Site name', placeholder: 'Campus Kabar', maxLength: 120 },
  { key: 'site_tagline', label: 'Tagline', placeholder: 'News, updates and information from the campus', maxLength: 300 },
  { key: 'footer_text', label: 'Footer text', placeholder: 'Short description shown in the site footer', maxLength: 500 },
  { key: 'contact_email', label: 'Contact email', placeholder: 'hello@example.edu', maxLength: 255 },
  { key: 'contact_phone', label: 'Contact phone', placeholder: '+977 …', maxLength: 60 },
  { key: 'contact_address', label: 'Contact address', placeholder: 'Campus address', maxLength: 300 },
];

export default function Settings() {
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getSettings();
        if (!cancelled) setValues(data || {});
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {};
      for (const f of FIELDS) {
        payload[f.key] = (values[f.key] || '').trim();
      }
      await updateSettings(payload);
      setNotice('Settings saved.');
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
          <h1>Site settings</h1>
          <p className="text-muted">
            Public-facing site identity and contact details shown in the header and footer.
          </p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {notice && <p className="success-text">{notice}</p>}

      <form onSubmit={handleSave} className="editor-form settings-form">
        {FIELDS.map((f) => (
          <label key={f.key}>
            {f.label}
            <input
              value={values[f.key] || ''}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              placeholder={f.placeholder}
              maxLength={f.maxLength}
            />
          </label>
        ))}
        <div className="form-actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </form>
    </section>
  );
}
