export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div style={{ maxWidth: 290 }}>
          <div className="mark">Zaffa <span style={{ fontFamily: 'Tajawal', color: 'var(--gold-soft)', fontSize: 16 }}>زفّة</span></div>
          <p className="muted" style={{ color: '#bb95a3' }}>La plateforme qui réunit tous les prestataires de mariage de Tunisie.</p>
          <div className="fsoc">
            <a aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg></a>
            <a aria-label="Facebook"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V5h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V9a1 1 0 0 1 1-1z"/></svg></a>
            <a aria-label="TikTok"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3c.3 2.3 1.7 3.9 4 4.2v3c-1.5 0-2.8-.4-4-1.1V15a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.1A3 3 0 1 0 13 15V3z"/></svg></a>
          </div>
        </div>
        <div><h4>Prestataires</h4><a>Devenir partenaire</a><a>Tarifs</a></div>
        <div><h4>Couples</h4><a>Comment ça marche</a><a>Inspiration</a></div>
        <div><h4>Zaffa</h4><a>À propos</a><a>Contact</a></div>
      </div>
    </footer>
  );
}
