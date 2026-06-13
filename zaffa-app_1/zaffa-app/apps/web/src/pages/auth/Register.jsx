import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth.jsx';
import { useToast } from '../../components/Toast.jsx';
import { api } from '../../lib/api.js';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [role, setRole] = useState('COUPLE');
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', businessName: '', categorySlug: 'salle', governorate: 'Tunis' });
  const [err, setErr] = useState('');
  useEffect(() => { api.categories().then(setCats); }, []);
  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const u = await register({ ...form, role }); toast('Compte créé 🎉'); nav(role === 'VENDOR' ? '/pro' : '/espace'); }
    catch (e) { setErr(e.message); }
  };
  return (
    <div className="auth-wrap"><div className="card">
      <h2 style={{ marginTop: 0 }}>Créer un compte</h2>
      <div className="auth-tabs">
        <button type="button" className={role === 'COUPLE' ? 'on' : ''} onClick={() => setRole('COUPLE')}>💍 Je me marie</button>
        <button type="button" className={role === 'VENDOR' ? 'on' : ''} onClick={() => setRole('VENDOR')}>🏛️ Je suis prestataire</button>
      </div>
      <form onSubmit={submit}>
        <div className="field"><label>Nom complet</label><input value={form.name} onChange={upd('name')} /></div>
        <div className="field"><label>E-mail</label><input type="email" value={form.email} onChange={upd('email')} /></div>
        <div className="field"><label>Téléphone</label><input value={form.phone} onChange={upd('phone')} /></div>
        <div className="field"><label>Mot de passe</label><input type="password" value={form.password} onChange={upd('password')} /></div>
        {role === 'VENDOR' && <>
          <div className="field"><label>Établissement</label><input value={form.businessName} onChange={upd('businessName')} /></div>
          <div className="field"><label>Catégorie</label><select value={form.categorySlug} onChange={upd('categorySlug')}>{cats.map((c) => <option key={c.id} value={c.slug}>{c.nameFr}</option>)}</select></div>
          <div className="field"><label>Gouvernorat</label><input value={form.governorate} onChange={upd('governorate')} /></div>
        </>}
        {err && <div className="err">{err}</div>}
        <button className="btn btn-wine" style={{ width: '100%' }}>Créer mon compte</button>
      </form>
      <p className="muted" style={{ marginTop: 12 }}>Déjà un compte ? <Link to="/connexion" style={{ color: 'var(--wine)', fontWeight: 700 }}>Connexion</Link></p>
    </div></div>
  );
}
