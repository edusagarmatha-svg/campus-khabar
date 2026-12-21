import { Link, useLocation } from 'react-router-dom';

export default function PreviewGate({
  title = 'Login to see latest stories',
  copy = 'Guests see only a short preview. Login to read every story in full.',
  loginLabel = 'Login',
  compact = false,
}) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;

  return (
    <section
      className={`preview-gate${compact ? ' preview-gate--compact' : ''}`}
      aria-label={title}
    >
      <div className="preview-gate-inner">
        <span className="preview-gate-label">Members only</span>
        <h2>{title}</h2>
        <p>{copy}</p>
        <div className="preview-gate-actions">
          <Link to="/login" state={{ from }} className="cat-btn cat-btn--red">
            {loginLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
