import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import VendorCard from '../../components/VendorCard.jsx';
import CategoryTile from '../../components/CategoryTile.jsx';
import Spinner from '../../components/Spinner.jsx';
import { useI18n } from '../../lib/i18n.jsx';
import AskAI from '../../components/AskAI.jsx';
import AskAI from '../../components/AskAI.jsx';

export default function Home() {
  const [cats, setCats] = useState([]);
  const [featured, setFeatured] = useState(null);
  const nav = useNavigate();
  const { t } = useI18n();
  const heroRef = useRef(null);

  useEffect(() => {
    api.categories().then(setCats).catch(() => {});
    api.vendors({ sort: 'rec' }).then((v) => setFeatured(v.slice(0, 6))).catch(() => setFeatured([]));
  }, []);

  // pétales + étoiles au curseur
  useEffect(() => {
    const hero = heroRef.current; if (!hero) return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let last = 0;
    const move = (e) => {
      const now = Date.now(); if (now - last < 45) return; last = now;
      const r = hero.getBoundingClientRect();
      const s = document.createElement('span'); s.className = 'spark';
      s.textContent = ['✦', '✧', '⋆'][Math.floor(Math.random() * 3)];
      s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;font-size:${8 + Math.random() * 10}px`;
      hero.appendChild(s); setTimeout(() => s.remove(), 850);
    };
    hero.addEventListener('mousemove', move);
    return () => hero.removeEventListener('mousemove', move);
  }, []);

  const mvp = cats.filter((c) => c.tier === 'MVP' || c.tier === 'FEATURED');
  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="petals">{Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="petal" style={{ left: `${Math.random() * 100}%`, fontSize: 10 + Math.random() * 10, animationDuration: `${8 + Math.random() * 9}s`, animationDelay: `${Math.random() * 9}s` }}>✦</span>
        ))}</div>
        <div className="wrap hero-in">
          <div className="eyebrow">{t('heroEyebrow')}</div>
          <div className="rule" />
          <h1>{t('heroTitle1')} <em>« na'am »</em> {t('heroTitle2')}</h1>
          <p>{t('heroText')}</p>
          <button className="btn btn-gold" onClick={() => nav('/recherche')}>{t('explore')}</button>
          <div className="hero-stats">
            <div><b>{featured ? '40+' : '—'}</b><span>Prestataires</span></div>
            <div><b>24</b><span>Gouvernorats</span></div>
            <div><b>{cats.length || 20}</b><span>Catégories</span></div>
            <div><b>4.8★</b><span>Note moyenne</span></div>
          </div>
        </div>
      </section>

      <section className="wrap section"><AskAI /></section>

      <section className="wrap section"><AskAI /></section>

      <section className="wrap section">
        <div className="sec-head"><div><div className="eyebrow">Par où commencer</div><h2>{t('browseCat')}</h2></div></div>
        <div className="cats">{mvp.map((c) => <CategoryTile key={c.id} c={c} />)}</div>
      </section>

      <section className="wrap section">
        <div className="sec-head"><div><div className="eyebrow">Sélection</div><h2>{t('favorites')}</h2></div></div>
        {featured === null ? <Spinner /> : <div className="grid">{featured.map((v) => <VendorCard key={v.id} v={v} />)}</div>}
      </section>
    </>
  );
}
