import { useEffect, useState } from 'react';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPrograms, getPublicProgram } from '../../api/programs';

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const list = await listPublicPrograms();
        setPrograms(Array.isArray(list) ? list : []);
        if (list.length > 0) setSelected(list[0].slug);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    (async () => {
      setDetailLoading(true);
      try {
        setDetail(await getPublicProgram(selected));
      } catch (e) {
        setDetail(null);
        setError(e.message);
      } finally {
        setDetailLoading(false);
      }
    })();
  }, [selected]);

  if (loading) {
    return (
      <div className="container page-center">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="programs-page">
      <Seo
        title="Programs & Syllabi — Campus Kabar"
        description="Browse academic programs and download semester-wise syllabi."
        url={absoluteUrl('/programs')}
      />

      <div className="container">
        <header className="page-header">
          <h1>Programs &amp; Syllabi</h1>
          <p className="page-subtitle">
            Select a program to view and download its semester-wise syllabus.
          </p>
        </header>

        {error && <p className="error-text">{error}</p>}

        {programs.length === 0 ? (
          <div className="empty-state">
            <p>No programs published yet.</p>
          </div>
        ) : (
          <>
            <div className="program-picker">
              <label htmlFor="program-select">Program</label>
              <select
                id="program-select"
                value={selected || ''}
                onChange={(e) => setSelected(e.target.value)}
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {detailLoading && <p className="text-muted">Loading syllabi…</p>}

            {detail && !detailLoading && (
              <section className="section">
                <div className="section-header">
                  <h2>{detail.name}</h2>
                </div>
                <dl className="program-meta">
                  {detail.code && (
                    <div><dt>Code</dt><dd>{detail.code}</dd></div>
                  )}
                  {detail.level && (
                    <div><dt>Level</dt><dd>{detail.level}</dd></div>
                  )}
                  {detail.program_type && (
                    <div><dt>Type</dt><dd>{detail.program_type}</dd></div>
                  )}
                  {detail.duration_years && (
                    <div>
                      <dt>Duration</dt>
                      <dd>
                        {detail.duration_years} year{detail.duration_years > 1 ? 's' : ''}
                        {detail.duration_type ? ` (${detail.duration_type})` : ''}
                      </dd>
                    </div>
                  )}
                  {detail.status === 'phased_out' && (
                    <div><dt>Status</dt><dd>Phased out</dd></div>
                  )}
                </dl>

                {detail.syllabi && detail.syllabi.length > 0 ? (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Semester</th>
                          <th>Title</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.syllabi.map((s, idx) => (
                          <tr key={s.id}>
                            <td>{idx + 1}</td>
                            <td className="cell-title">{s.semester_label}</td>
                            <td>{s.title || '—'}</td>
                            <td>
                              {s.media && s.media.file_url ? (
                                <a
                                  href={s.media.file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="section-link"
                                >
                                  View / Download
                                </a>
                              ) : (
                                <span className="muted">Not uploaded</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>Syllabi for this program have not been published yet.</p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
