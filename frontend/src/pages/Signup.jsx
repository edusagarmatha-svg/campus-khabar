import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import PasswordInput from '../components/forms/PasswordInput';
import GoogleAuthButton from '../components/auth/GoogleAuthButton';

function resolveRedirect(value) {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    if (value === '/login' || value === '/signup') return null;
    return value;
  }
  return null;
}

export default function Signup() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = resolveRedirect(location.state?.from);

  if (!loading && user) {
    return <Navigate to={from && !from.startsWith('/admin') ? from : '/'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate(from && !from.startsWith('/admin') ? from : '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign up failed');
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
          <span className="auth-eyebrow">Campus Kabar · Free account</span>
          <h2>Join the campus community.</h2>
          <p>
            Create a free account to read every story, notice, announcement and
            programme on Campus Kabar.
          </p>
          <ul className="auth-points">
            <li>Full access to all news and articles</li>
            <li>Every official notice and announcement</li>
            <li>All programmes with semester syllabus PDFs</li>
          </ul>
        </div>
        <Link to="/" className="auth-back">
          <span aria-hidden="true">←</span> Back to Campus Kabar
        </Link>
      </aside>

      <main className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form-head">
            <span className="auth-eyebrow auth-eyebrow--dark">Get started</span>
            <h1>Create your account</h1>
            <p className="auth-sub">
              Sign up free to read news, articles, notices, announcements and
              programmes.
            </p>
          </div>

          <GoogleAuthButton
            label="Sign up with Google"
            onError={setError}
            onUnavailable={() => {
              setError('');
              setNotice('Google sign-up is not available yet. Use the form below for now.');
            }}
          />
          <div className="auth-divider">
            <span>or sign up with email</span>
          </div>

          <label className="auth-field">
            <span>Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Your name"
              maxLength={120}
              required
            />
          </label>
          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              maxLength={255}
              required
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
            <span className="auth-hint">At least 8 characters.</span>
          </label>
          <label className="auth-field">
            <span>Confirm password</span>
            <PasswordInput
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              placeholder="Type your password again"
              minLength={8}
              required
            />
          </label>

          {error && <p className="error-text auth-message">{error}</p>}
          {notice && <p className="auth-notice auth-message">{notice}</p>}

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" state={location.state} className="auth-signup-link">
              Login
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
