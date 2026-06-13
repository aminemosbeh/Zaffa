import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useI18n, LanguageSwitcher } from '../lib/i18n.jsx';

export default function Nav() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand"><span className="mark">Zaffa</span><span className="ar">زفّة</span></Link>
        <div className="links">
          <NavLink to="/recherche">{t('discover')}</NavLink>
          {user?.role === 'COUPLE' && <NavLink to="/espace">{t('myWedding')}</NavLink>}
          {user?.role === 'VENDOR' && <NavLink to="/pro">{t('proSpace')}</NavLink>}
          {user?.role === 'ADMIN' && <NavLink to="/admin">{t('admin')}</NavLink>}
        </div>
        <div className="right">
          <LanguageSwitcher />
          {!user && <><Link to="/connexion" className="btn btn-line sm">{t('login')}</Link><Link to="/inscription" className="btn btn-wine sm">{t('signup')}</Link></>}
          {user && <>
            <button className="avatar" onClick={() => setOpen((o) => !o)}><span className="av">{user.name[0]?.toUpperCase()}</span>{user.name.split(' ')[0]}</button>
            {open && (
              <div className="menu" onMouseLeave={() => setOpen(false)}>
                {user.role === 'COUPLE' && <Link to="/espace" onClick={() => setOpen(false)}>📋 {t('myWedding')}</Link>}
                {user.role === 'VENDOR' && <Link to="/pro" onClick={() => setOpen(false)}>🏛️ {t('proSpace')}</Link>}
                {user.role === 'ADMIN' && <Link to="/admin" onClick={() => setOpen(false)}>🛠️ {t('admin')}</Link>}
                <button onClick={() => { logout(); setOpen(false); nav('/'); }}>↩ {t('logout')}</button>
              </div>
            )}
          </>}
        </div>
      </div>
    </header>
  );
}
