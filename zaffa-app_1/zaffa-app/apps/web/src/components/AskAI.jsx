import { useState } from 'react';
import VendorCard from './VendorCard.jsx';
import { api } from '../lib/api.js';

const EXAMPLES = [
  'salle 300 personnes moins de 5000 DT près de Sousse',
  'photographe à Tunis',
  'traiteur couscous pour 200 invités',
];

export default function AskAI() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const ask = async (query) => {
    const text = query ?? q; if (!text.trim()) return;
    setQ(text); setLoading(true);
    try { setRes(await api.aiSearch(text)); } finally { setLoading(false); }
  };
  return (
    <div className="card" style={{ background: 'linear-gradient(120deg,#fff,#fbf1e0)' }}>
      <div className="eyebrow">Assistant IA</div>
      <h3 style={{ margin: '6px 0 12px' }}>Décrivez votre besoin, on s'occupe du reste</h3>
      <div className="row">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} placeholder="Ex : salle 300 personnes, moins de 5000 DT, près de Sousse" />
        <button className="btn btn-wine" onClick={() => ask()}>{loading ? '…' : 'Rechercher'}</button>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        {EXAMPLES.map((e) => <button key={e} className="btn btn-line sm" onClick={() => ask(e)}>{e}</button>)}
      </div>
      {res && (
        <div style={{ marginTop: 16 }}>
          <p className="muted">Compris : {Object.entries(res.interpreted).map(([k, v]) => `${k}=${v}`).join(' · ') || 'recherche large'}</p>
          {res.results.length ? <div className="grid">{res.results.slice(0, 3).map((v) => <VendorCard key={v.id} v={v} />)}</div> : <p className="muted">Aucun résultat.</p>}
        </div>
      )}
    </div>
  );
}
