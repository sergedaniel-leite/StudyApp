import React from 'react';
import { NavLink } from 'react-router-dom';
import { MoonStar, SunMedium } from 'lucide-react';
import { useTheme } from '../App';
import StudioBrand from './StudioBrand';

export default function CahierHeader({ extraAction } = {}) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <header className={`studio-public-header${extraAction ? ' has-extra-action' : ''}`}>
      <StudioBrand />
      <nav aria-label="Navigation principale">
        <NavLink to="/decouvrir/cours">Cours</NavLink>
        <NavLink to="/decouvrir/exercices">Exercices</NavLink>
        <NavLink to="/connexion">Connexion</NavLink>
      </nav>
      {extraAction}
      <button className="theme-toggle" type="button" onClick={toggleTheme}
        aria-label={dark ? 'Activer le mode clair' : 'Activer le mode sombre'}>
        {dark ? <SunMedium size={19} aria-hidden="true" /> : <MoonStar size={19} aria-hidden="true" />}
      </button>
    </header>
  );
}
