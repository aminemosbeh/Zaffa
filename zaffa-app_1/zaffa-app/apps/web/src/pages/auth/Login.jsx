import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth.jsx';
import { useToast } from '../../components/Toast.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const u = await login(form); toast(`Bienvenue, ${u.name.split(' ')[0]} !`); nav(u.role === 'VENDOR' ? '/pro' : u.role === 'ADMIN' ? '/admin' : '/espace'); }
    catch (e) { setErr(e.message); }
  };
  return (
    <div className="auth-wrap"><div className="card">
      <h2 style={{ marginTop: 0 }}>Connexion</h2>
      <p className="muted">Démo : sarra@example.com · vendor0@zaffa.tn · admin@zaffa.tn (password123)</p>
      <form onSubmit={submit}>
        <div className="field"><label>E-mail</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="field"><label>Mot de passe</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        {err && <div className="err">{err}</div>}
        <button className="btn btn-wine" style={{ width: '100%' }}>Se connecter</button>
      </form>
      <p className="muted" style={{ marginTop: 12 }}>Pas de compte ? <Link to="/inscription" style={{ color: 'var(--wine)', fontWeight: 700 }}>Inscription</Link></p>
    </div></div>
  );
}
