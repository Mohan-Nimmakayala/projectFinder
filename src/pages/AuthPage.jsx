import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import * as api from '../api';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import Field from '../components/ui/Field';
import Callout from '../components/ui/Callout';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const user = isRegister ? await signUp(form) : await signIn({ email: form.email, password: form.password });
      if (!user.profileComplete && user.role !== 'ADMIN') navigate('/profile', { replace: true });
      else navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <PageFrame narrow>
      <section className="auth-panel">
        <div>
          <p className="eyebrow">{isRegister ? 'Join the board' : 'Welcome back'}</p>
          <h1>{isRegister ? 'Create your student profile.' : 'Log in to your workspace.'}</h1>
          <p>Use the backend accounts from the SQL seed, or create a new student account.</p>
          <div className="seed-note">
            <span>Seed password</span>
            <strong>Test@1234</strong>
          </div>
        </div>
        <form className="form-card" onSubmit={submit}>
          {error && <Callout tone="danger">{error}</Callout>}
          {isRegister && (
            <Field label="Name">
              <input className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
          )}
          <Field label="Email">
            <input className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </Field>
          <Field label="Password">
            <input className="input" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </Field>
          <button className="primary full" disabled={loading}>
            {loading ? <Loader2 className="spin" size={17} /> : <Sparkles size={17} />}
            {isRegister ? 'Create account' : 'Log in'}
          </button>
          <p className="center muted">
            {isRegister ? 'Already registered?' : 'New here?'}{' '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link>
          </p>
        </form>
      </section>
    </PageFrame>
  );
}
