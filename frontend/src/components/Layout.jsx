import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Clock3, LogOut, MoonStar,
  SunMedium, UserRound, Sparkles, ShieldCheck, Award,
  Route as RouteIcon, Ellipsis, X, MessageCircleHeart, Pencil,
} from 'lucide-react';
import StudioBrand from './StudioBrand';
import { api } from '../api';
import { useAuth, useTheme } from '../App';
import { openCookiePreferences } from '../analytics';
import { OPEN_FEEDBACK_EVENT } from './FeedbackWidget';

const navItems = [
  ['/dashboard', RouteIcon, 'Parcours', 'journey'],
  ['/seance', Sparkles, 'Séance du jour', 'session'],
  ['/cours', CourseBookIcon, 'Cours', 'course'],
  ['/exercices', Pencil, 'Exercices', 'exercise'],
  ['/historique', Clock3, 'Historique', 'history'],
  ['/recompenses', Award, 'Récompenses', 'reward'],
  ['/profil', UserRound, 'Profil', 'profile'],
];

function MenuIcon({ icon: Icon, tone }) {
  return <span className="learner-menu-icon" data-tone={tone} aria-hidden="true"><Icon size={18} /></span>;
}

function CourseBookIcon({ size = 21 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 5.5C9.4 3.6 6.2 3 2 4v15c4.2-1 7.4-.4 10 1.5Z" fill="currentColor" opacity=".72" />
      <path d="M12 5.5C14.6 3.6 17.8 3 22 4v15c-4.2-1-7.4-.4-10 1.5Z" fill="currentColor" />
      <path d="m5 8 4 .5M5 11l4 .5m6-3 4-.5m-4 3.5 4-.5" stroke="var(--learner-icon-bg)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const mobileItems = navItems.filter(([to]) => ['/dashboard', '/cours', '/exercices', '/profil'].includes(to));

export default function Layout() {
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const nav = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    setMoreOpen(false);
    nav('/connexion');
  };

  const items = [
    ...navItems,
    ...(user?.role === 'admin' ? [['/admin', ShieldCheck, 'Admin', 'history'], ['/admin/avis', MessageCircleHeart, 'Avis utilisateurs', 'feedback']] : []),
  ];
  const navSectionActive = (to) => (to === '/cours' && location.pathname.startsWith('/chapitre/'))
    || (to === '/exercices' && location.pathname.startsWith('/exercice/'));
  const focusMode = /^\/exercice\/\d+\/?$/.test(location.pathname);

  return (
    <div className={`app-shell${focusMode ? " studio-focus" : ""}`}>
      <aside className="sidebar">
        <div className="brand-row">
          <StudioBrand to="/dashboard" />
          <button className="theme-toggle learner-theme-toggle" onClick={toggleTheme} title="Changer de thème" aria-label="Changer de thème">
            {theme === 'dark' ? <SunMedium size={18} /> : <MoonStar size={18} />}
          </button>
        </div>
        <div className="sidebar-tag">Maths & physique pour progresser pas à pas</div>
        <nav aria-label="Navigation principale">
          {items.map(([to, Icon, label, tone]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `nav-item ${isActive || navSectionActive(to) ? 'active' : ''}`}>
              <MenuIcon icon={Icon} tone={tone} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user?.first_name?.[0]?.toUpperCase()}</div>
          <div><strong>{user?.first_name}</strong><span>{user?.level}</span></div>
          <button onClick={logout} title="Se déconnecter" aria-label="Se déconnecter"><LogOut size={18} /></button>
        </div>
        <div className="sidebar-legal"><button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT))}>Donner mon avis</button><NavLink to="/confidentialite">Confidentialité</NavLink><button type="button" onClick={openCookiePreferences}>Cookies</button></div>
      </aside>

      <header className="mobile-app-header">
        <StudioBrand to="/dashboard" />
        <div className="studio-header-actions">
          <button className="theme-toggle learner-theme-toggle" onClick={toggleTheme} aria-label="Changer de thème" title="Changer de thème">
            {theme === 'dark' ? <SunMedium size={19} /> : <MoonStar size={19} />}
          </button>
          <button type="button" className="theme-toggle" onClick={() => setMoreOpen((open) => !open)} aria-label="Plus de pages" aria-expanded={moreOpen}><Ellipsis size={21} /></button>
        </div>
      </header>

      <main className="main"><Outlet /></main>

      <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
        {mobileItems.map(([to, Icon, label, tone]) => (
          <NavLink
            key={to}
            data-tone={tone}
            to={to}
            end={false}
            className={({ isActive }) => `mobile-bottom-link ${isActive || navSectionActive(to) ? 'active' : ''}`}
            onClick={() => setMoreOpen(false)}
          >
            <span className="mobile-bottom-icon" aria-hidden="true"><Icon size={21} /></span><span>{label}</span>
          </NavLink>
        ))}

      </nav>

      {moreOpen && <>
        <button type="button" className="mobile-more-backdrop" onClick={() => setMoreOpen(false)} aria-label="Fermer le menu" />
        <div className="mobile-more-sheet" role="dialog" aria-label="Autres pages">
          <div className="mobile-more-head"><strong>Mon espace</strong><button type="button" onClick={() => setMoreOpen(false)} aria-label="Fermer"><X size={20} /></button></div>
          <div className="mobile-more-grid">
            {items.filter(([to]) => !mobileItems.some(([mobileTo]) => mobileTo === to)).map(([to, Icon, label, tone]) => (
              <NavLink key={to} to={to} onClick={() => setMoreOpen(false)}><MenuIcon icon={Icon} tone={tone} />{label}</NavLink>
            ))}
            <button type="button" onClick={() => { setMoreOpen(false); window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT)); }}><MenuIcon icon={MessageCircleHeart} tone="feedback" />Donner mon avis</button>
          </div>
          <div className="mobile-more-secondary">
            <NavLink to="/confidentialite" onClick={() => setMoreOpen(false)}>Confidentialité</NavLink>
            <button type="button" onClick={() => { setMoreOpen(false); openCookiePreferences(); }}>Préférences cookies</button>
            <button type="button" onClick={logout}>Déconnexion</button>
          </div>
        </div>
      </>}
    </div>
  );
}
