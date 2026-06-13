import { Link } from 'react-router-dom';
import { Illo, grad } from '../lib/illustrations.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function VendorCard({ v, fav, onFav }) {
  const { user } = useAuth();
  const d = v.distanceKm;
  return (
    <article className={'vcard' + (v.premium ? ' premium' : '')}>
      <div className="vphoto">
        <div className="bg" style={{ background: grad(v.category) }}>
          {v.photo && <img src={v.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: .85 }} />}
        </div>
        {!v.photo && <div className="art"><Illo id={v.category} style={{ width: 80, height: 80 }} /></div>}
        <div className="vgrad" />
        <span className="tag">{v.categoryName}</span>
        {v.premium && <span className="spons">✦ Coup de cœur</span>}
        {onFav && (
          <button className={'heart' + (fav ? ' on' : '')} onClick={() => onFav(v)} aria-label="Favori">
            <svg width="17" height="17" viewBox="0 0 24 24" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>
          </button>
        )}
      </div>
      <div className="vbody">
        <h3>{v.businessName}</h3>
        <div className="muted">📍 {v.governorate}{d != null && <> · <span className="dist">à {d < 10 ? d.toFixed(1) : Math.round(d)} km</span></>}</div>
        <div className="stars">★ {v.ratingAvg?.toFixed(1)} <span className="muted">· {v.ratingCount} avis</span></div>
        <div className="vfoot">
          <div className="price"><small>À partir de</small><b>{v.priceFrom?.toLocaleString('fr-FR')} {v.currency || 'DT'}</b></div>
          <Link to={`/prestataire/${v.id}`} className="btn btn-line sm">Voir le profil →</Link>
        </div>
      </div>
    </article>
  );
}
