import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useToast } from '../../components/Toast.jsx';
import VendorCard from '../../components/VendorCard.jsx';
import Spinner from '../../components/Spinner.jsx';
import { CAT_COLORS } from '../../lib/illustrations.jsx';
import { useI18n } from '../../lib/i18n.jsx';

const GOVS = ['Tunis', 'Ariana', 'Ben Arous', 'Nabeul / Hammamet', 'Sousse', 'Monastir', 'Sfax', 'Bizerte', 'Kairouan'];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useI18n();
  const [cats, setCats] = useState([]);
  const [vendors, setVendors] = useState(null);
  const [loc, setLoc] = useState(null);
  const [mode, setMode] = useState('list');
  const [favs, setFavs] = useState(new Set());
  const mapRef = useRef(null), mapObj = useRef(null), layer = useRef(null);
  const q = Object.fromEntries(params);

  useEffect(() => { api.categories().then(setCats); }, []);
  useEffect(() => { if (user) api.favorites().then((f) => setFavs(new Set(f.map((x) => x.id)))).catch(() => {}); }, [user]);
  useEffect(() => {
    setVendors(null);
    const query = { ...q }; if (loc) { query.lat = loc.lat; query.lng = loc.lng; }
    api.vendors(query).then(setVendors).catch(() => setVendors([]));
  }, [params, loc]);

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p); };
  const near = () => navigator.geolocation?.getCurrentPosition(
    (p) => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); set('sort', 'near'); toast('Autour de vous'); },
    () => toast('Localisation indisponible'));

  const toggleFav = async (v) => {
    if (!user) { toast('Connectez-vous pour enregistrer vos favoris'); return; }
    const has = favs.has(v.id); const next = new Set(favs);
    has ? next.delete(v.id) : next.add(v.id); setFavs(next);
    try { has ? await api.removeFavorite(v.id) : await api.addFavorite(v.id); } catch { setFavs(favs); }
  };

  // carte Leaflet
  useEffect(() => {
    if (mode !== 'map' || !window.L || !mapRef.current) return;
    if (!mapObj.current) {
      mapObj.current = window.L.map(mapRef.current, { scrollWheelZoom: false }).setView([35.6, 10], 6.4);
      window.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '© OpenStreetMap, © CARTO', subdomains: 'abcd' }).addTo(mapObj.current);
      layer.current = window.L.layerGroup().addTo(mapObj.current);
    }
    setTimeout(() => mapObj.current.invalidateSize(), 60);
    if (layer.current && vendors) {
      layer.current.clearLayers(); const bounds = [];
      if (loc) window.L.marker([loc.lat, loc.lng]).addTo(layer.current).bindPopup('Vous êtes ici');
      vendors.forEach((v) => {
        if (v.lat == null) return;
        const col = (CAT_COLORS[v.category] || CAT_COLORS.salle)[0];
        const html = `<div class="pin" style="background:${col}"><span>${v.premium ? '★' : ''}</span></div>`;
        const mk = window.L.marker([v.lat, v.lng], { icon: window.L.divIcon({ className: '', html, iconSize: [26, 32], iconAnchor: [13, 32] }) }).addTo(layer.current);
        mk.bindPopup(`<b>${v.businessName}</b><br>★ ${v.ratingAvg?.toFixed(1)} · <a href="/prestataire/${v.id}">Voir</a>`);
        bounds.push([v.lat, v.lng]);
      });
      if (bounds.length > 1) mapObj.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [mode, vendors, loc]);

  return (
    <section className="wrap section">
      <div className="sec-head"><div><div className="eyebrow">Résultats</div><h2>Prestataires</h2></div>
        {vendors && <span className="muted">{vendors.length} {t('results')}</span>}</div>
      <div className="filters">
        <button className="btn btn-line sm" onClick={near}>📍 {t('near')}</button>
        <select value={q.category || ''} onChange={(e) => set('category', e.target.value)}>
          <option value="">{t('allCats')}</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.nameFr}</option>)}
        </select>
        <select value={q.gov || ''} onChange={(e) => set('gov', e.target.value)}>
          <option value="">{t('allTunisia')}</option>{GOVS.map((g) => <option key={g}>{g}</option>)}
        </select>
        <input type="date" value={q.date || ''} onChange={(e) => set('date', e.target.value)} title="Disponible le" />
        <select value={q.sort || 'rec'} onChange={(e) => set('sort', e.target.value)}>
          <option value="rec">{t('relevance')}</option><option value="rate">{t('topRated')}</option>
          <option value="near">{t('nearest')}</option><option value="lo">{t('priceUp')}</option><option value="hi">{t('priceDown')}</option>
        </select>
        <div className="toggle">
          <button className={mode === 'list' ? 'on' : ''} onClick={() => setMode('list')}>{t('list')}</button>
          <button className={mode === 'map' ? 'on' : ''} onClick={() => setMode('map')}>{t('map')}</button>
        </div>
      </div>

      {vendors === null ? <Spinner /> : mode === 'map' ? <div id="map" ref={mapRef} /> :
        vendors.length ? <div className="grid">{vendors.map((v) => <VendorCard key={v.id} v={v} fav={favs.has(v.id)} onFav={toggleFav} />)}</div> :
          <div className="empty">Aucun prestataire ne correspond à ces filtres.</div>}
    </section>
  );
}
