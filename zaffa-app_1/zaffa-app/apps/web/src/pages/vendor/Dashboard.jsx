import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/Toast.jsx';
import Spinner from '../../components/Spinner.jsx';

export default function VendorSpace() {
  const toast = useToast();
  const [tab, setTab] = useState('stats');
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [off, setOff] = useState([]);
  const [newDay, setNewDay] = useState('');
  const [newPhoto, setNewPhoto] = useState('');

  const load = () => {
    api.myProfile().then(setProfile).catch(() => {});
    api.myStats().then(setStats).catch(() => {});
    api.vendorLeads().then(setLeads).catch(() => {});
    api.unavailable().then(setOff).catch(() => {});
  };
  useEffect(load, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { await api.updateProfile({ businessName: profile.businessName, description: profile.description, priceFrom: Number(profile.priceFrom), governorate: profile.governorate }); toast('Profil mis à jour ✦'); }
    catch (e) { toast(e.message); }
  };
  const setStatus = async (id, status) => { await api.updateLead(id, status); setLeads((l) => l.map((x) => x.id === id ? { ...x, status } : x)); };
  const addDay = async () => { if (!newDay) return; await api.addUnavailable(newDay); setNewDay(''); api.unavailable().then(setOff); toast('Jour bloqué'); };
  const rmDay = async (d) => { await api.removeUnavailable(d); api.unavailable().then(setOff); };
  const addPhoto = async () => { if (!newPhoto) return; await api.addPhoto(newPhoto); setNewPhoto(''); api.myProfile().then(setProfile); toast('Photo ajoutée'); };
  const uploadFile = async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const { url } = await api.uploadPhoto(f); await api.addPhoto(url); api.myProfile().then(setProfile); toast('Photo ajoutée ✦'); } catch (err) { toast(err.message); } };
  const rmPhoto = async (id) => { await api.removePhoto(id); api.myProfile().then(setProfile); };

  if (!profile) return <div className="wrap section"><Spinner /></div>;
  const Kpi = ({ label, value }) => <div className="panel" style={{ textAlign: 'center' }}><div style={{ fontFamily: 'Fraunces', fontSize: 30, color: 'var(--wine)' }}>{value}</div><div className="muted">{label}</div></div>;

  return (
    <section className="wrap section">
      <h2>Espace prestataire — {profile.businessName}</h2>
      <div className="tabs">
        {[['stats', 'Statistiques'], ['leads', 'Demandes'], ['profile', 'Profil'], ['gallery', 'Galerie'], ['agenda', 'Agenda']].map(([k, l]) =>
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'stats' && stats && (
        <div className="cats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          <Kpi label="Demandes (leads)" value={stats.leads} />
          <Kpi label="Gagnées" value={stats.won} />
          <Kpi label="Conversion" value={`${stats.conversion}%`} />
          <Kpi label="Réservations" value={stats.reservations} />
          <Kpi label="Favoris" value={stats.favorites} />
          <Kpi label="Note" value={`${stats.ratingAvg?.toFixed(1)}★`} />
          <Kpi label="Plan" value={stats.plan} />
          <Kpi label="Vérifié" value={stats.verified ? '✓' : '—'} />
        </div>
      )}

      {tab === 'leads' && (
        <div className="card"><table>
          <thead><tr><th>Client</th><th>Date mariage</th><th>Invités</th><th>Message</th><th>Statut</th></tr></thead>
          <tbody>{leads.length ? leads.map((l) => (
            <tr key={l.id}><td>{l.name}</td><td>{l.weddingDate ? new Date(l.weddingDate).toLocaleDateString('fr-FR') : '—'}</td>
              <td>{l.guests || '—'}</td><td>{l.message || '—'}</td>
              <td><select value={l.status} onChange={(e) => setStatus(l.id, e.target.value)} style={{ width: 'auto' }}>{['NEW', 'QUOTED', 'WON', 'LOST'].map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>)) : <tr><td colSpan="5" className="muted">Aucune demande pour l'instant.</td></tr>}</tbody>
        </table></div>
      )}

      {tab === 'profile' && (
        <form className="card" onSubmit={saveProfile} style={{ maxWidth: 560 }}>
          <div className="field"><label>Nom de l'établissement</label><input value={profile.businessName} onChange={(e) => setProfile({ ...profile, businessName: e.target.value })} /></div>
          <div className="field"><label>Description</label><textarea rows="3" value={profile.description || ''} onChange={(e) => setProfile({ ...profile, description: e.target.value })} /></div>
          <div className="row">
            <div className="field" style={{ flex: 1 }}><label>Prix à partir de (DT)</label><input type="number" value={profile.priceFrom} onChange={(e) => setProfile({ ...profile, priceFrom: e.target.value })} /></div>
            <div className="field" style={{ flex: 1 }}><label>Gouvernorat</label><input value={profile.governorate} onChange={(e) => setProfile({ ...profile, governorate: e.target.value })} /></div>
          </div>
          <button className="btn btn-wine">Enregistrer</button>
        </form>
      )}

      {tab === 'gallery' && (
        <div className="card">
          <div className="row" style={{ marginBottom: 14 }}><input type="file" accept="image/*" onChange={uploadFile} style={{ width: 'auto' }} /><span className="muted">ou</span><input placeholder="URL de la photo" value={newPhoto} onChange={(e) => setNewPhoto(e.target.value)} /><button className="btn btn-wine" onClick={addPhoto}>Ajouter</button></div>
          <div className="grid">{(profile.photos || []).map((p) => (
            <div key={p.id} style={{ position: 'relative' }}><img src={p.url} alt="" style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }} /><button className="btn btn-line sm" style={{ position: 'absolute', top: 8, right: 8, background: '#fff' }} onClick={() => rmPhoto(p.id)}>✕</button></div>
          ))}</div>
          {!profile.photos?.length && <p className="muted">Aucune photo. Ajoutez vos plus belles réalisations.</p>}
        </div>
      )}

      {tab === 'agenda' && (
        <div className="card" style={{ maxWidth: 520 }}>
          <h3 style={{ marginTop: 0 }}>Jours indisponibles</h3>
          <p className="muted">Bloquez les dates déjà prises : elles n'apparaîtront plus dans « disponible à ma date ».</p>
          <div className="row" style={{ marginBottom: 14 }}><input type="date" value={newDay} onChange={(e) => setNewDay(e.target.value)} style={{ width: 'auto' }} /><button className="btn btn-wine" onClick={addDay}>Bloquer</button></div>
          {off.length ? off.map((d) => (
            <div key={d} className="row" style={{ justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line-soft)' }}>
              <span>{new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              <button className="btn btn-line sm" onClick={() => rmDay(d)}>Libérer</button>
            </div>
          )) : <p className="muted">Aucun jour bloqué.</p>}
        </div>
      )}
    </section>
  );
}
