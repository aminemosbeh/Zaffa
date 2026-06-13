import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/Toast.jsx';
import { Illo, grad } from '../../lib/illustrations.jsx';

const ALLOC = [['salle', 'Salle', .24], ['traiteur', 'Traiteur', .20], ['robe', 'Robe', .08], ['photo', 'Photo & Vidéo', .10],
  ['deco', 'Décoration', .09], ['musique', 'DJ & Animation', .07], ['beaute', 'Coiffure & Maquillage', .05],
  ['planner', 'Planner', .02], ['gateau', 'Pâtisserie', .03], ['voiture', 'Voiture', .03], ['bijoux', 'Bijoux', .05], ['costume', 'Costume', .04]];
const CHECK = ['Fixer la date', 'Définir le budget', 'Réserver la salle', 'Choisir le traiteur', 'Robe de mariée',
  'Costume du marié', 'Photographe & vidéaste', 'Décoration', 'DJ / Zaffa', 'Coiffure & maquillage',
  'Liste des invités', 'Faire-part', 'Voiture du cortège', 'Soirée de henné', 'Alliances'];
const fmt = (n) => (n || 0).toLocaleString('fr-FR');

export default function CoupleSpace() {
  const toast = useToast();
  const [tab, setTab] = useState('rdv');
  const [bookings, setBookings] = useState([]);
  const [favs, setFavs] = useState([]);
  const [w, setW] = useState({ date: '', budget: 15000, checklist: {}, spending: {} });

  useEffect(() => {
    api.myBookings().then(setBookings).catch(() => {});
    api.favorites().then(setFavs).catch(() => {});
    api.getWedding().then((d) => setW({
      date: d.date ? d.date.slice(0, 10) : '', budget: d.budget || 15000,
      checklist: d.checklist || {}, spending: d.spending || {},
    })).catch(() => {});
  }, []);

  const save = (patch) => { const next = { ...w, ...patch }; setW(next); api.saveWedding(next).catch(() => toast('Sauvegarde impossible')); };
  const days = w.date ? Math.max(0, Math.ceil((new Date(w.date) - new Date()) / 86400000)) : null;
  const spent = ALLOC.reduce((s, [k]) => s + (Number(w.spending[k]) || 0), 0);
  const done = CHECK.filter((_, i) => w.checklist[i]).length;

  return (
    <section className="wrap section">
      <h2>Mon espace mariage</h2>
      <div className="tabs">
        {[['rdv', 'Mes RDV'], ['fav', 'Favoris'], ['budget', 'Budget'], ['check', 'Check-list']].map(([k, l]) =>
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'rdv' && (bookings.length ? bookings.map((b) => (
        <div key={b.id} className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 12 }}>
          <div style={{ width: 50, height: 50, borderRadius: 12, display: 'grid', placeItems: 'center', color: 'var(--champagne)', background: grad(b.vendor?.category?.slug || 'salle') }}><Illo id={b.vendor?.category?.slug || 'salle'} style={{ width: 26, height: 26 }} /></div>
          <div style={{ flex: 1 }}><b>{b.vendor?.businessName}</b><div className="muted">{new Date(b.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à {b.time}</div></div>
          <div style={{ textAlign: 'right' }}><span className="stars">{b.type === 'RESERVATION' ? `Réservation · ${b.depositAmount} DT` : 'Visite'}</span><div className="muted">{b.status}</div></div>
        </div>
      )) : <div className="empty">Aucun rendez-vous. <Link to="/recherche" style={{ color: 'var(--wine)', fontWeight: 700 }}>Trouver un prestataire →</Link></div>)}

      {tab === 'fav' && (favs.length ? <div className="grid">{favs.map((v) => (
        <div key={v.id} className="card"><b>{v.businessName}</b><div className="muted">{v.governorate}</div><Link to={`/prestataire/${v.id}`} className="btn btn-line sm" style={{ marginTop: 10 }}>Voir →</Link></div>
      ))}</div> : <div className="empty">Aucun favori pour l'instant.</div>)}

      {tab === 'budget' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }} className="dash2">
          <div className="panel">
            <h3>⏳ Compte à rebours</h3>
            <input type="date" value={w.date} onChange={(e) => save({ date: e.target.value })} style={{ width: 'auto' }} />
            {days != null && <div className="count" style={{ marginTop: 12 }}>
              <div className="u"><b>{days}</b><span>Jours</span></div>
              <div className="u"><b>{Math.floor(days / 7)}</b><span>Semaines</span></div>
              <div className="u"><b>{Math.floor(days / 30)}</b><span>Mois</span></div>
            </div>}
          </div>
          <div className="panel">
            <h3>💰 Budget</h3>
            <div className="row" style={{ margin: '6px 0 12px' }}>
              <input type="number" value={w.budget} onChange={(e) => save({ budget: Number(e.target.value) })} style={{ width: 170, fontWeight: 700 }} /> <b className="muted">DT</b>
            </div>
            {ALLOC.map(([k, label, pct]) => (
              <div key={k} className="bud-row">
                <span style={{ fontWeight: 600 }}>{label}</span>
                <span className="muted">conseillé {fmt(Math.round(w.budget * pct))} DT</span>
                <input type="number" placeholder="0" value={w.spending[k] || ''} onChange={(e) => save({ spending: { ...w.spending, [k]: e.target.value } })} />
              </div>
            ))}
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
              <span className="muted">Dépensé : <b style={{ color: 'var(--wine)' }}>{fmt(spent)} DT</b></span>
              <span className="muted">Restant : <b style={{ color: w.budget - spent >= 0 ? 'var(--ok)' : '#bd463c' }}>{fmt(w.budget - spent)} DT</b></span>
            </div>
          </div>
        </div>
      )}

      {tab === 'check' && (
        <div className="panel" style={{ maxWidth: 640 }}>
          <h3>✅ Check-list du mariage</h3>
          <div className="prog"><i style={{ width: `${(done / CHECK.length) * 100}%` }} /></div>
          <p className="muted">{done} / {CHECK.length} tâches terminées</p>
          {CHECK.map((c, i) => (
            <div key={i} className={'check' + (w.checklist[i] ? ' done' : '')} onClick={() => save({ checklist: { ...w.checklist, [i]: !w.checklist[i] } })}>
              <span className="box">{w.checklist[i] ? '✓' : ''}</span><span className="lb">{c}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
