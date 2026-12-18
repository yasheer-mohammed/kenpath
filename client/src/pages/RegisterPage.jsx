import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateAuthRegister } from '../utils/validation';

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validateAuthRegister(form);
    if (message) {
      setError(message);
      setSuccess('');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      setSuccess('Account created successfully.');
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
        <p className="mt-1 text-slate-600">Create your patient account</p>
      </div>

      <form className="card-panel space-y-4" onSubmit={handleSubmit} noValidate>
        <h1 className="font-display text-2xl font-semibold text-brand-900">Register</h1>

        {error ? (
          <p className="alert-error" role="alert">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="alert-success" role="status">
            {success}
          </p>
        ) : null}

        <label className="field">
          Name
          <input
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
        </label>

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
            autoComplete="new-password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
        </label>

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link className="font-semibold text-brand-700" to="/login">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
