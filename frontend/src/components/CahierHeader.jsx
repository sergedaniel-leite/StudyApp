import React from 'react';
import { NavLink } from 'react-router-dom';
import StudioBrand from './StudioBrand';

export default function CahierHeader() {
  return (
    <header className="studio-public-header">
      <StudioBrand />
      <nav aria-label="Navigation principale">
        <NavLink to="/decouvrir/cours">Cours</NavLink>
        <NavLink to="/decouvrir/exercices">Exercices</NavLink>
        <NavLink to="/connexion">Connexion</NavLink>
      </nav>
    </header>
  );
}
