import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/Toast.jsx';

export default function AdminSpace() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [vendors, setVendors] = useState([]);
  const load = () => { api.adminStats().then(setStats).catch(() => {}); api.adminVendors().then(setVendors).catch(() => {}); };
  useEffect(load, []);
  const verify = async (id) => { await api.verifyVendor(id); toast('Prestataire vérifié ✓'); load(); };
  const Kpi = ({ label, value }) => <div className="panel" style={{ textAlign: 'center' }}><div style={{ fontFamily: 'Fraunces', fontSize: 30, color: 'var(--wine)' }}>{value}</div><div className="muted">{label}</div></div>;

  return (
    <section className="wrap section">
      <h2>Console d'administration</h2>
      {stats && (
        <div className="cats" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginTop: 8 }}>
          <Kpi label="Couples" value={stats.couples} />
          <Kpi label="Prestataires" value={stats.vendors} />
          <Kpi label="Vérifiés" value={stats.verifiedVendors} />
          <Kpi label="Réservations" value={stats.reservations} />
          <Kpi label="Leads" value={stats.leads} />
          <Kpi label="RDV" value={stats.bookings} />
          <Kpi label="GMV acomptes" value={`${stats.gmvDeposits} DT`} />
        </div>
      )}
      <h3 style={{ marginTop: 26 }}>Modération des prestataires</h3>
      <div className="card"><table>
        <thead><tr><th>Établissement</th><th>Catégorie</th><th>Plan</th><th>Vérifié</th><th></th></tr></thead>
        <tbody>{vendors.map((v) => (
          <tr key={v.id}><td>{v.businessName}</td><td>{v.category?.nameFr}</td><td>{v.plan}</td><td>{v.verified ? '✓' : '—'}</td>
            <td>{!v.verified && <button className="btn btn-wine sm" onClick={() => verify(v.id)}>Vérifier</button>}</td>
          </tr>))}</tbody>
      </table></div>
    </section>
  );
}
