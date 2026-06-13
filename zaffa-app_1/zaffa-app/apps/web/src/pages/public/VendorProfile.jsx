import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Illo, grad } from '../../lib/illustrations.jsx';
import Spinner from '../../components/Spinner.jsx';

const ymd = (d) => d.toISOString().slice(0, 10);
const firstOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const SLOTS = ['10:00', '11:30', '14:00', '16:00', '18:00'];
const METHODS = ['Flouci', 'D17', 'e-Dinar', 'Carte bancaire'];

export default function VendorProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [v, setV] = useState(null);
  const [month, setMonth] = useState(firstOfMonth(new Date()));
  const [busy, setBusy] = useState([]);
  const [sel, setSel] = useState('');
  const [time, setTime] = useState('');
  const [channel, setChannel] = useState('sms');
  const [contact, setContact] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [pay, setPay] = useState('');

  useEffect(() => { api.vendor(id).then(setV); }, [id]);
  useEffect(() => {
    const m = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
    api.availability(id, m).then((r) => setBusy(r.busy)).catch(() => setBusy([]));
  }, [id, month]);

  if (!v) return <div className="wrap section"><Spinner /></div>;

  const deposit = v.category === 'traiteur' ? 500 : Math.max(200, Math.round(v.priceFrom * 0.3));

  const book = async (type) => {
    if (!user) { toast('Connectez-vous pour réserver'); return nav('/connexion'); }
    if (!sel || !time) return toast('Choisissez une date et un créneau');
    if (type === 'RESERVATION' && !pay) return toast('Choisissez un moyen de paiement');
    try {
      await api.book({ vendorId: id, date: sel, time, type, paymentMethod: pay, reminderChannel: channel, contact });
      toast(type === 'RESERVATION' ? 'Réservation confirmée ✦' : 'Rendez-vous enregistré ✦', 4200);
      nav('/espace');
    } catch (e) { toast(e.message); }
  };

  const submitReview = async (rating) => {
    try { await api.review({ vendorId: id, rating, comment: 'Très bonne expérience.' }); toast('Merci pour votre avis !'); api.vendor(id).then(setV); }
    catch (e) { toast(e.message); }
  };

  // calendrier
  const y = month.getFullYear(), m = month.getMonth();
  const startDow = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minMonth = firstOfMonth(new Date());
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(<div key={'o' + i} className="day off" />);
  for (let dn = 1; dn <= days; dn++) {
    const dd = new Date(y, m, dn), ds = ymd(dd);
    let cls = 'day'; let click;
    if (dd < today) cls += ' past';
    else if (busy.includes(ds)) cls += ' bk';
    else { cls += ' av' + (sel === ds ? ' sel' : ''); click = () => { setSel(ds); setTime(''); setPayOpen(false); }; }
    cells.push(<div key={dn} className={cls} onClick={click}>{dn}</div>);
  }

  return (
    <section className="wrap section">
      <div className="card">
        {/* en-tête + galerie */}
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{ width: 220, height: 150, borderRadius: 16, overflow: 'hidden', position: 'relative', background: grad(v.category), display: 'grid', placeItems: 'center', color: 'var(--champagne)', flex: 'none' }}>
            {v.photos?.[0]?.url ? <img src={v.photos[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Illo id={v.category} style={{ width: 70, height: 70 }} />}
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="eyebrow">{v.category?.nameFr || v.categoryName}</div>
            <h1 style={{ margin: '4px 0' }}>{v.businessName}</h1>
            <div className="stars">★ {v.ratingAvg?.toFixed(1)} <span className="muted">· {v.ratingCount} avis · 📍 {v.governorate}</span></div>
            {v.verified && <p className="muted">✓ Prestataire vérifié · répond ~{v.responseRate}% du temps</p>}
            <div className="row" style={{ marginTop: 10 }}>
              {['WhatsApp', 'Facebook', 'Copier le lien'].map((s) => <button key={s} className="btn btn-line sm" onClick={() => toast(s === 'Copier le lien' ? 'Lien copié (démo)' : 'Partage ' + s + ' (démo)')}>{s}</button>)}
            </div>
          </div>
        </div>
        <p style={{ marginTop: 16 }}>{v.description}</p>

        {/* services */}
        <h3 style={{ marginTop: 18 }}>Services & tarifs</h3>
        {v.services?.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <span>{s.label}</span><b style={{ color: 'var(--wine)', fontFamily: 'Fraunces' }}>{s.price}</b>
          </div>
        ))}

        {/* disponibilités & réservation */}
        <h3 style={{ marginTop: 22 }}>Disponibilités & réservation</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 8 }} className="bk-grid">
          <div className="cal">
            <div className="cal-h">
              <button disabled={month <= minMonth} onClick={() => setMonth(new Date(y, m - 1, 1))}>‹</button>
              <b>{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</b>
              <button onClick={() => setMonth(new Date(y, m + 1, 1))}>›</button>
            </div>
            <div className="cal-grid">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <div key={i} className="dow">{d}</div>)}{cells}</div>
          </div>
          <div>
            <div className="muted" style={{ fontWeight: 700, marginBottom: 8 }}>{sel ? `Créneaux le ${new Date(sel).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'Choisissez une date disponible'}</div>
            <div className="slots">{sel ? SLOTS.map((s) => <button key={s} className={'slot' + (time === s ? ' on' : '')} onClick={() => setTime(s)}>{s}</button>) : <span className="muted">—</span>}</div>
            <div className="muted" style={{ fontWeight: 700, margin: '14px 0 6px' }}>Me rappeler par</div>
            <div className="row">
              <button className={'slot' + (channel === 'sms' ? ' on' : '')} onClick={() => setChannel('sms')}>📲 SMS</button>
              <button className={'slot' + (channel === 'email' ? ' on' : '')} onClick={() => setChannel('email')}>✉️ E-mail</button>
            </div>
            <input style={{ marginTop: 10 }} placeholder={channel === 'sms' ? 'Téléphone' : 'E-mail'} value={contact} onChange={(e) => setContact(e.target.value)} />
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn btn-line" style={{ flex: 1 }} onClick={() => book('VISIT')}>Prendre RDV (visite)</button>
              <button className="btn btn-wine" style={{ flex: 1 }} onClick={() => { if (!sel || !time) return toast('Choisissez une date et un créneau'); setPayOpen(true); }}>Réserver · {deposit} DT</button>
            </div>
            {payOpen && (
              <div style={{ marginTop: 12, borderTop: '1px dashed var(--line)', paddingTop: 12 }}>
                <div className="row" style={{ justifyContent: 'space-between', background: 'var(--cream-2)', borderRadius: 12, padding: '12px 14px' }}>
                  <span>Acompte (30 %)<br /><small className="muted">solde le jour J</small></span><b style={{ fontFamily: 'Fraunces', fontSize: 20, color: 'var(--wine)' }}>{deposit} DT</b>
                </div>
                <div className="pm">{METHODS.map((p) => <button key={p} className={'pmb' + (pay === p ? ' on' : '')} onClick={() => setPay(p)}>💳 {p}</button>)}</div>
                <div style={{ fontSize: 12, color: 'var(--ok)' }}>🛡️ Acompte sécurisé — remboursé si le prestataire annule.</div>
                <button className="btn btn-wine" style={{ width: '100%', marginTop: 10 }} onClick={() => book('RESERVATION')}>Payer l'acompte & réserver</button>
                <div className="muted" style={{ textAlign: 'center', fontSize: 11, marginTop: 6 }}>Démo — aucun paiement réel n'est effectué.</div>
              </div>
            )}
          </div>
        </div>

        {/* avis */}
        <h3 style={{ marginTop: 22 }}>Avis</h3>
        {v.reviews?.length ? v.reviews.map((r) => (
          <div key={r.id} style={{ padding: '11px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <b>{r.user?.name}</b> <span className="stars">{'★'.repeat(r.rating)}</span>
            <div className="muted">{r.comment}</div>
          </div>
        )) : <p className="muted">Pas encore d'avis.</p>}
        {user?.role === 'COUPLE' && (
          <div className="row" style={{ marginTop: 12 }}>
            <span className="muted">Vous avez réservé ? Notez :</span>
            {[5, 4, 3].map((n) => <button key={n} className="btn btn-line sm" onClick={() => submitReview(n)}>{'★'.repeat(n)}</button>)}
          </div>
        )}
      </div>
    </section>
  );
}
