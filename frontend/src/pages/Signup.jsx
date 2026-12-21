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
  const { register, googleLogin, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = resolveRedirect(location.state?.from);

  if (!loading && user) {
    return <Navigate to={from && !from.startsWith('/admin') ? from : '/'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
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

  async function handleGoogle(credential) {
    setError('');
    setSubmitting(true);
    try {
      await googleLogin(credential);
      navigate(from && !from.startsWith('/admin') ? from : '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Google sign-up failed');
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
          <h1>Create your account</h1>
          <p className="auth-sub">
            Sign up free to read news, articles, notices, announcements and programmes.
          </p>
        </div>
        <label>
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={120}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={255}
            required
          />
        </label>
        <label>
          Password
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
          <span className="auth-hint">At least 8 characters.</span>
        </label>
        <label>
          Confirm password
          <PasswordInput
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <GoogleAuthButton onCredential={handleGoogle} text="signup_with" />
        <p className="auth-alt">
          Already have an account?{' '}
          <Link to="/login" state={location.state}>
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
