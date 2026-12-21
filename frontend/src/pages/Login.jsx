import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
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
  const { login, googleLogin, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = resolveRedirect(location.state?.from);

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

  async function handleGoogle(credential) {
    setError('');
    setSubmitting(true);
    try {
      const logged = await googleLogin(credential);
      navigate(destinationFor(logged, from), { replace: true });
    } catch (err) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <img src="/campus-khabar-logo.webp" alt="Campus Kabar" width="1507" height="347" />
        </div>
        <div>
          <h1>Login</h1>
          <p className="auth-sub">
            Login to read news, articles, notices, announcements and programmes.
            Staff members use the same form and go to the admin console.
          </p>
        </div>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <GoogleAuthButton onCredential={handleGoogle} text="continue_with" />
        <p className="auth-alt">
          New to Campus Kabar?{' '}
          <Link to="/signup" state={location.state}>
            Create an account
          </Link>
        </p>
        <p className="auth-alt auth-alt--muted">
          <Link to="/">Back to Campus Kabar</Link>
        </p>
      </form>
    </div>
  );
}
