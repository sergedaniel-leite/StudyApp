import React from 'react';
import { Link } from 'react-router-dom';

export default function CahierHeader() {
  return (
    <header className="cahier-header">
      <Link to="/" className="cahier-wordmark">ExoDéclic</Link>
      <nav aria-label="Navigation principale">
        <Link to="/decouvrir/cours">Cours</Link>
        <Link to="/decouvrir/exercices">Exercices</Link>
        <Link to="/connexion">Connexion</Link>
      </nav>
    </header>
  );
}
