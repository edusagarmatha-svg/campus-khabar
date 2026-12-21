import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { getPublicProgram } from '../../api/programs';
import PreviewGate from '../../components/public/PreviewGate';

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ProgramDetail() {
  const { slug } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setNotFound(false);
      setError('');
      try {
        setProgram(await getPublicProgram(slug));
      } catch (e) {
        if (e.status === 404) {
          setNotFound(true);
        } else {
          setError(e.message);
        }
        setProgram(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="container page-center">
        <p>Loading…</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container page-center">
        <div className="empty-state">
          <h3>Program not found</h3>
          <p>The program you are looking for does not exist or is no longer published.</p>
          <Link to="/programs" className="section-link">Back to Programs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="programs-page">
      <Seo
        title={program ? `${program.name} Syllabi — Campus Kabar` : 'Program — Campus Kabar'}
        description={program ? `Semester-wise syllabus for ${program.name}.` : undefined}
        url={absoluteUrl(`/programs/${slug}`)}
      />

      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/programs">Programs</Link>
          <span aria-hidden="true">/</span>
          <span>{program ? program.name : '…'}</span>
        </nav>

        {error && <p className="error-text">{error}</p>}

        {program && (
          <>
            <header className="page-header">
              <h1>{program.name}</h1>
              <p className="page-subtitle">
                Semester-wise syllabus — view or download the PDF for each semester.
              </p>
            </header>

            <dl className="program-meta">
              {program.code && (
                <div><dt>Code</dt><dd>{program.code}</dd></div>
              )}
              {program.level && (
                <div><dt>Level</dt><dd>{program.level}</dd></div>
              )}
              {program.faculty && (
                <div><dt>Faculty</dt><dd>{program.faculty}</dd></div>
              )}
              {program.program_type && (
                <div><dt>Type</dt><dd>{program.program_type}</dd></div>
              )}
              {program.duration_years && (
                <div>
                  <dt>Duration</dt>
                  <dd>
                    {program.duration_years} year{program.duration_years > 1 ? 's' : ''}
                    {program.duration_type ? ` (${program.duration_type})` : ''}
                  </dd>
                </div>
              )}
              {(program.start_date || program.end_date) && (
                <div>
                  <dt>Period</dt>
                  <dd>
                    {formatDate(program.start_date) || '—'} — {formatDate(program.end_date) || '—'}
                  </dd>
                </div>
              )}
              {program.status === 'phased_out' && (
                <div><dt>Status</dt><dd>Phased out</dd></div>
              )}
            </dl>

            {program.syllabi && program.syllabi.length > 0 ? (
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
                    {program.syllabi.map((s, idx) => (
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
                          ) : program.preview?.limited ? (
                            <span className="muted">Login to view</span>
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

            {program.preview?.limited && program.syllabi && program.syllabi.length > 0 && (
              <PreviewGate
                shown={program.syllabi.length}
                total={program.syllabus_total ?? program.syllabi.length}
                noun="semester syllabi"
                title={
                  (program.syllabus_total ?? 0) > program.syllabi.length
                    ? `Login to see all ${program.syllabus_total} semester syllabi`
                    : 'Login to download syllabus PDFs'
                }
                copy="Guests can preview the first semesters. Login or create a free account to download every syllabus PDF."
                loginLabel="Login to show more"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
