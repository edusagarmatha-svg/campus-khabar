import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import PasswordInput from '../components/forms/PasswordInput';
import GoogleAuthButton from '../components/auth/GoogleAuthButton';

function isStaff(user) {
  return user?.role === 'admin' || user?.role === 'editor';
}

// Only ever send users back to an internal path. Staff keep access to staff
// pages; readers never land on a staff path.
function resolveRedirect(value) {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    if (value === '/login' || value === '/signup') return null;
    return value;
  }
  return null;
}

function destinationFor(user, requested) {
  if (requested && (isStaff(user) || !requested.startsWith('/admin'))) {
    return requested;
  }
  return isStaff(user) ? '/admin' : '/';
}

export default function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() =>
    searchParams.get('google') === 'error'
      ? 'Google sign-in failed or was cancelled — try again.'
      : ''
  );
  const [submitting, setSubmitting] = useState(false);

  const from = resolveRedirect(location.state?.from);

  // Strip the one-shot google=error flag so it does not linger in the URL.
  useEffect(() => {
    if (searchParams.get('google')) {
      const next = new URLSearchParams(searchParams);
      next.delete('google');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loading && user) {
    return <Navigate to={destinationFor(user, from)} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const logged = await login(email, password);
      navigate(destinationFor(logged, from), { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-visual">
        <Link to="/" className="auth-visual-brand" aria-label="Campus Kabar home">
          <img src="/campus-khabar-logo.webp" alt="Campus Kabar" width="1507" height="347" />
        </Link>
        <div className="auth-visual-copy">
          <span className="auth-eyebrow">Campus Kabar · Member access</span>
          <h2>Every story, notice and syllabus — in one place.</h2>
          <p>
            Login to read all campus news, notices, announcements and academic
            programmes.
          </p>
          <ul className="auth-points">
            <li>Read every news story and article</li>
            <li>Open all official notices and announcements</li>
            <li>View and download every semester syllabus</li>
          </ul>
        </div>
        <Link to="/" className="auth-back">
          <span aria-hidden="true">←</span> Back to Campus Kabar
        </Link>
      </aside>

      <main className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form-head">
            <span className="auth-eyebrow auth-eyebrow--dark">Welcome back</span>
            <h1>Login to your account</h1>
            <p className="auth-sub">
              Use your email and password. Staff members use the same form and
              go to the admin console.
            </p>
          </div>

          <GoogleAuthButton label="Continue with Google" />
          <div className="auth-divider">
            <span>or continue with email</span>
          </div>

          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
            />
          </label>

          {error && <p className="error-text auth-message">{error}</p>}

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="auth-switch">
            New to Campus Kabar?{' '}
            <Link to="/signup" state={location.state} className="auth-signup-link">
              Create an account
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
