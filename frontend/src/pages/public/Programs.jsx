import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPrograms } from '../../api/programs';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDuration(program) {
  if (!program.duration_years) return '—';
  const unit = program.duration_type === 'annual' ? 'year' : program.duration_type === 'semester' ? 'semester' : 'yr';
  return `${program.duration_years} ${unit}${program.duration_years > 1 ? 's' : ''}`;
}

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const list = await listPublicPrograms();
        setPrograms(Array.isArray(list) ? list : []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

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
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SN</th>
                  <th>Level</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Duration</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {programs.map((p, idx) => (
                  <tr key={p.id}>
                    <td>{idx + 1}</td>
                    <td>{p.level || '—'}</td>
                    <td>{p.code || '—'}</td>
                    <td className="cell-title">
                      <Link to={`/programs/${p.slug}`} className="program-name-link">
                        {p.name}
                      </Link>
                      {p.syllabus_count > 0 && (
                        <span className="text-muted"> ({p.syllabus_count} syllabus{p.syllabus_count > 1 ? 'es' : ''})</span>
                      )}
                    </td>
                    <td>{p.program_type || '—'}</td>
                    <td>{formatDuration(p)}</td>
                    <td>{formatDate(p.start_date)}</td>
                    <td>{formatDate(p.end_date)}</td>
                    <td>
                      {p.status === 'phased_out' ? (
                        <span className="badge badge--muted">Phased out</span>
                      ) : (
                        <span className="badge badge--success">Active</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
