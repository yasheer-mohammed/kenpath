import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateAuthLogin } from '../utils/validation';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validateAuthLogin(form);
    if (message) {
      setError(message);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(form.email.trim(), form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-8">
      <div className="mb-6 text-center">
        <p className="font-display text-4xl font-bold text-brand-800">Sweety</p>
        <p className="mt-1 text-slate-600">Sign in to track your blood glucose</p>
      </div>

      <form className="card-panel space-y-4" onSubmit={handleSubmit} noValidate>
        <h1 className="font-display text-2xl font-semibold text-brand-900">Log in</h1>

        {error ? (
          <p className="alert-error" role="alert">
            {error}
          </p>
        ) : null}

        <label className="field">
          Email
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
        </label>

        <label className="field">
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
        </label>

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Log in'}
        </button>

        <p className="text-center text-sm text-slate-600">
          New here?{' '}
          <Link className="font-semibold text-brand-700" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
