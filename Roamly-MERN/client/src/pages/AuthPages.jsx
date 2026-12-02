import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';
import Notice from '../components/Notice';

function AuthShell({ title, description, children, footer }) {
  return <main className="auth-page container"><div className="auth-card"><div className="auth-symbol"><Compass size={23} /></div><div className="eyebrow muted-eyebrow">WELCOME TO ROAMLY</div><h1>{title}</h1><p className="auth-description">{description}</p>{children}<div className="auth-footer">{footer}</div></div><aside className="auth-aside"><div className="auth-aside-art">⌂</div><p>Make room for<br /><em>somewhere new.</em></p><span>Find stays. Make memories. Travel your way.</span></aside></main>;
}

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await login(form); navigate(location.state?.from?.pathname || '/'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Welcome back" description="Log in to save stays, plan trips and host a place." footer={<>New to Roamly? <Link to="/register">Create an account</Link></>}>
    <form className="form-stack" onSubmit={submit}><Notice>{error}</Notice><label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" /></label><button className="button button-dark button-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'} <ArrowRight size={17} /></button></form>
  </AuthShell>;
}

export function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await register(form); navigate('/'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Create your account" description="Join Roamly to save places, book stays and share your own space." footer={<>Already have an account? <Link to="/login">Log in</Link></>}>
    <form className="form-stack" onSubmit={submit}><Notice>{error}</Notice><label>Your name<input autoComplete="name" required minLength="2" maxLength="60" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aryan Jindal" /></label><label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label><button className="button button-dark button-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <ArrowRight size={17} /></button><small className="form-hint">Your password is stored as a secure hash, not plain text.</small></form>
  </AuthShell>;
}
