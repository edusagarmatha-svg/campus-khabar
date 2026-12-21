import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../../components/public/Seo';
import { absoluteUrl } from '../../config/site';
import { listPublicPrograms } from '../../api/programs';
import { ArrowRight, Breadcrumbs } from '../../components/public/editorial';
import useReveal from '../../hooks/useReveal';

const LEVEL_ORDER = ['Bachelor', 'Master', 'PGD', 'MPhil', 'PhD'];

function levelRank(level) {
  const i = LEVEL_ORDER.indexOf(level || '');
  return i === -1 ? 99 : i;
}

function DocIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const ref = useReveal(`programs-${loading}-${programs.length}-${level}-${query}`);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await listPublicPrograms();
        if (active) setPrograms(Array.isArray(list) ? list : []);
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

  const totalSyllabi = useMemo(
    () => programs.reduce((sum, p) => sum + (Number(p.syllabus_count) || 0), 0),
    [programs],
  );
  const withSyllabi = useMemo(
    () => programs.filter((p) => (Number(p.syllabus_count) || 0) > 0).length,
    [programs],
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return programs
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => {
        if (level !== 'all' && (p.level || 'Other') !== level) return false;
        if (term && !String(p.name || '').toLowerCase().includes(term)) return false;
        return true;
      })
      .sort(
        (a, b) =>
          levelRank(a.p.level) - levelRank(b.p.level) ||
          (a.p.sort_order ?? 0) - (b.p.sort_order ?? 0) ||
          a.i - b.i,
      )
      .map(({ p }) => p);
  }, [programs, level, query]);

  const filtered = level !== 'all' || query.trim() !== '';

  function resetFilters() {
    setLevel('all');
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
            Browse every programme offered on campus. Open a programme to view and download its
            semester-wise syllabus PDFs.
          </p>
          <dl className="cat-prog-stats">
            <div>
              <dt>Programmes</dt>
              <dd>{programs.length}</dd>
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
              <dt>With syllabi</dt>
              <dd>{withSyllabi}</dd>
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
            </div>

            <div className="cat-prog-count">
              <span>
                Showing <strong>{visible.length}</strong> of {programs.length} programmes
                {level !== 'all' && <> in {level}</>}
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
              <div className="cat-prog-grid">
                {visible.map((p, i) => {
                  const count = Number(p.syllabus_count) || 0;
                  return (
                    <Link
                      key={p.id}
                      to={`/programs/${p.slug}`}
                      className={`cat-prog-card${count > 0 ? ' cat-prog-card--ready' : ''}`}
                      data-reveal
                      style={{ '--reveal-delay': `${Math.min(i, 7) * 45}ms` }}
                    >
                      <span className="cat-prog-card-top">
                        <span className="cat-prog-level">{p.level || 'Programme'}</span>
                        {p.status === 'phased_out' && (
                          <span className="cat-prog-status">Phased out</span>
                        )}
                      </span>
                      <span className="cat-prog-name">{p.name}</span>
                      <span className="cat-prog-card-foot">
                        {count > 0 ? (
                          <span className="cat-prog-pdf">
                            <DocIcon />
                            {count} syllabus PDF{count === 1 ? '' : 's'}
                          </span>
                        ) : (
                          <span className="cat-prog-soon">Syllabi not uploaded yet</span>
                        )}
                        <span className="cat-prog-go" aria-hidden="true">
                          <ArrowRight size={15} />
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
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
