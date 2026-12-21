import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPrograms } from '../../api/programs';
import { Breadcrumbs } from '../../components/public/editorial';
import PreviewGate from '../../components/public/PreviewGate';
import useReveal from '../../hooks/useReveal';

const LEVEL_ORDER = ['Bachelor', 'Master', 'PGD', 'MPhil', 'PhD'];

function levelRank(level) {
  const i = LEVEL_ORDER.indexOf(level || '');
  return i === -1 ? 99 : i;
}

function formatDate(value) {
  if (!value) return null;
  const s = String(value).slice(0, 10);
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function formatDuration(program) {
  const value = Number(program.duration_years);
  if (!value) return null;
  const unit = program.duration_type === 'semester' ? 'semester' : 'year';
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

function formatDurationType(value) {
  if (!value) return null;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function statusLabel(status) {
  return status === 'phased_out' ? 'Phased out' : 'Active';
}

function Cell({ children }) {
  return children ? <>{children}</> : <span className="cat-prog-dash">—</span>;
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [total, setTotal] = useState(0);
  const [syllabusTotal, setSyllabusTotal] = useState(0);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [level, setLevel] = useState('all');
  const [faculty, setFaculty] = useState('all');
  const [query, setQuery] = useState('');
  const ref = useReveal(`programs-${loading}-${programs.length}-${level}-${faculty}-${query}`);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const info = await listPublicPrograms();
        if (!active) return;
        setPrograms(Array.isArray(info?.programs) ? info.programs : []);
        setTotal(Number.isFinite(info?.total) ? info.total : 0);
        setSyllabusTotal(Number.isFinite(info?.syllabusTotal) ? info.syllabusTotal : 0);
        setLocked(Boolean(info?.locked));
      } catch (e) {
        if (active) setError(e.message || 'Could not load programs.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const levels = useMemo(() => {
    const counts = new Map();
    programs.forEach((p) => {
      const key = p.level || 'Other';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => levelRank(a[0]) - levelRank(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [programs]);

  const faculties = useMemo(() => {
    const counts = new Map();
    programs.forEach((p) => {
      const key = p.faculty || 'Unassigned';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => {
        if (a[0] === 'Unassigned') return 1;
        if (b[0] === 'Unassigned') return -1;
        return a[0].localeCompare(b[0]);
      })
      .map(([name, count]) => ({ name, count }));
  }, [programs]);

  const totalSyllabi = useMemo(
    () =>
      syllabusTotal ||
      programs.reduce((sum, p) => sum + (Number(p.syllabus_count) || 0), 0),
    [programs, syllabusTotal],
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return programs
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => {
        if (level !== 'all' && (p.level || 'Other') !== level) return false;
        if (faculty !== 'all' && (p.faculty || 'Unassigned') !== faculty) return false;
        if (term) {
          const hay = `${p.name || ''} ${p.code || ''}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          levelRank(a.p.level) - levelRank(b.p.level) ||
          (a.p.sort_order ?? 0) - (b.p.sort_order ?? 0) ||
          a.i - b.i,
      )
      .map(({ p }) => p);
  }, [programs, level, faculty, query]);

  const filtered = level !== 'all' || faculty !== 'all' || query.trim() !== '';

  function resetFilters() {
    setLevel('all');
    setFaculty('all');
    setQuery('');
  }

  if (loading) {
    return (
      <div className="container page-center">
        <p>Loading programs…</p>
      </div>
    );
  }

  return (
    <div className="cat-prog" ref={ref}>
      <Seo
        title="Programs & Syllabi — Campus Kabar"
        description="Browse academic programs and download semester-wise syllabi."
        url={absoluteUrl('/programs')}
      />

      <header className="cat-prog-mast">
        <div className="container cat-prog-mast-inner">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Programs & syllabi' }]} tone="dark" />
          <div className="cat-prog-mast-row">
            <span>Academics · Programme catalogue</span>
            <span className="cat-prog-seal">Syllabus library</span>
          </div>
          <h1>
            Programs &amp;
            <br />
            Syllabi
          </h1>
          <p className="cat-prog-sub">
            Browse every programme offered on campus by faculty and study level. Open a
            programme to view and download its semester-wise syllabus PDFs.
          </p>
          <dl className="cat-prog-stats">
            <div>
              <dt>Programmes</dt>
              <dd>{total || programs.length}</dd>
            </div>
            <div>
              <dt>Study levels</dt>
              <dd>{levels.length}</dd>
            </div>
            <div>
              <dt>Syllabus PDFs</dt>
              <dd>{totalSyllabi}</dd>
            </div>
            <div>
              <dt>Faculties</dt>
              <dd>{faculties.filter((f) => f.name !== 'Unassigned').length}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="container cat-prog-body">
        {error && (
          <p className="cat-prog-error" role="alert">
            {error}
          </p>
        )}

        {programs.length === 0 ? (
          <div className="cat-prog-empty">
            <span className="cat-overline">Catalogue</span>
            <h2>No programmes published yet.</h2>
            <p>Programmes appear here as soon as the academic office publishes them.</p>
          </div>
        ) : (
          <>
            <div className="cat-prog-toolbar" data-reveal>
              <label className="cat-prog-search">
                <SearchIcon />
                <span className="sr-only">Search programmes</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search programmes by name — try “business” or “tourism”…"
                />
              </label>
              <div className="cat-prog-levels" role="group" aria-label="Filter programmes by level">
                <button
                  type="button"
                  className={level === 'all' ? 'is-active' : ''}
                  aria-pressed={level === 'all'}
                  onClick={() => setLevel('all')}
                >
                  All <span>{programs.length}</span>
                </button>
                {levels.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className={level === item.name ? 'is-active' : ''}
                    aria-pressed={level === item.name}
                    onClick={() => setLevel(item.name)}
                  >
                    {item.name} <span>{item.count}</span>
                  </button>
                ))}
              </div>
              {faculties.length > 1 && (
                <div className="cat-prog-faculties" role="group" aria-label="Filter programmes by faculty">
                  <span className="cat-prog-filter-label">Faculty</span>
                  <div className="cat-prog-levels">
                    <button
                      type="button"
                      className={faculty === 'all' ? 'is-active' : ''}
                      aria-pressed={faculty === 'all'}
                      onClick={() => setFaculty('all')}
                    >
                      All faculties <span>{programs.length}</span>
                    </button>
                    {faculties.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        className={faculty === item.name ? 'is-active' : ''}
                        aria-pressed={faculty === item.name}
                        onClick={() => setFaculty(item.name)}
                      >
                        {item.name} <span>{item.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="cat-prog-count">
              <span>
                Showing <strong>{visible.length}</strong> of {total || programs.length} programmes
                {level !== 'all' && <> at {level} level</>}
                {faculty !== 'all' && <> in {faculty}</>}
                {query.trim() && <> matching “{query.trim()}”</>}
              </span>
              {filtered && (
                <button type="button" className="cat-prog-reset" onClick={resetFilters}>
                  Reset filters
                </button>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="cat-prog-empty" role="status">
                <span className="cat-overline">No match</span>
                <h2>No programme matches your filters.</h2>
                <p>Try a shorter keyword, or show every study level again.</p>
                <button type="button" className="cat-btn cat-btn--ink" onClick={resetFilters}>
                  Show all programmes
                </button>
              </div>
            ) : (
              <div className="cat-prog-table-wrap" data-reveal>
                <table className="cat-prog-table">
                  <thead>
                    <tr>
                      <th scope="col">Level</th>
                      <th scope="col">Code</th>
                      <th scope="col">Name</th>
                      <th scope="col">PType</th>
                      <th scope="col">DType</th>
                      <th scope="col">Duration</th>
                      <th scope="col">Start</th>
                      <th scope="col">End</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((p) => (
                      <tr key={p.id}>
                        <td>
                          {p.level ? (
                            <span className="cat-prog-level">{p.level}</span>
                          ) : (
                            <span className="cat-prog-dash">—</span>
                          )}
                        </td>
                        <td className="cat-prog-code">
                          <Cell>{p.code}</Cell>
                        </td>
                        <td className="cat-prog-name-cell">
                          <Link to={`/programs/${p.slug}`}>{p.name}</Link>
                          {p.faculty && <span className="cat-prog-faculty">{p.faculty}</span>}
                        </td>
                        <td>
                          <Cell>{p.program_type}</Cell>
                        </td>
                        <td>
                          <Cell>{formatDurationType(p.duration_type)}</Cell>
                        </td>
                        <td className="cat-prog-nowrap">
                          <Cell>{formatDuration(p)}</Cell>
                        </td>
                        <td className="cat-prog-nowrap">
                          <Cell>{formatDate(p.start_date)}</Cell>
                        </td>
                        <td className="cat-prog-nowrap">
                          <Cell>{formatDate(p.end_date)}</Cell>
                        </td>
                        <td>
                          <span
                            className={`cat-prog-pill${
                              p.status === 'phased_out' ? ' cat-prog-pill--out' : ' cat-prog-pill--active'
                            }`}
                          >
                            {statusLabel(p.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {locked && (
              <PreviewGate
                title="Login to see all programmes"
                copy="Guests see only the first programmes. Login to view every programme and its syllabus."
              />
            )}

            <div className="cat-prog-foot" data-reveal>
              <p>
                Looking for a circular or an update? Notices, announcements and the full archive
                are one click away.
              </p>
              <div className="cat-prog-foot-links">
                <Link to="/category/notices">Notices</Link>
                <Link to="/category/announcements">Announcements</Link>
                <Link to="/search">Search the archive</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
