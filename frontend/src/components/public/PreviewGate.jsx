import { Link, useLocation } from 'react-router-dom';

export default function PreviewGate({
  shown = 0,
  total = 0,
  noun = 'stories',
  title,
  copy,
  loginLabel = 'Login to show more',
  signupLabel = 'Create free account',
  compact = false,
}) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;
  const remaining = Math.max(0, (Number(total) || 0) - (Number(shown) || 0));

  let heading = title;
  if (!heading) {
    if (remaining > 0) heading = `Login to see ${remaining} more ${noun}`;
    else heading = `Login to see all ${total || ''} ${noun}`.replace(/\s+/g, ' ').trim();
  }
  const message =
    copy ||
    (remaining > 0
      ? `You are seeing ${shown} of ${total} ${noun} as a guest. Login or create a free account to see all of them.`
      : `Login or create a free account to open every ${noun}.`);

  return (
    <section
      className={`preview-gate${compact ? ' preview-gate--compact' : ''}`}
      aria-label="Login to see more"
    >
      <div className="preview-gate-inner">
        <span className="preview-gate-label">Members only</span>
        <h2>{heading}</h2>
        <p>{message}</p>
        <div className="preview-gate-actions">
          <Link to="/login" state={{ from }} className="cat-btn cat-btn--red">
            {loginLabel}
          </Link>
          <Link to="/signup" state={{ from }} className="cat-btn cat-btn--ink">
            {signupLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
