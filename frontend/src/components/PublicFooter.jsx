import React from 'react';
import { Link } from 'react-router-dom';
import { openCookiePreferences } from '../analytics';
import { OPEN_FEEDBACK_EVENT } from './FeedbackWidget';

export default function PublicFooter({ showFeedback = false }) {
  return (
    <footer className="public-footer">
      <span>© {new Date().getFullYear()} ExoDéclic</span>
      <Link to="/decouvrir/cours">Cours gratuits</Link>
      <Link to="/decouvrir/exercices">Exercices corrigés</Link>
      <Link to="/confidentialite">Confidentialité</Link>
      <button type="button" className="footer-link-button" onClick={openCookiePreferences}>Gérer les cookies</button>
      <Link to="/connexion">Connexion</Link>
      {showFeedback && <button type="button" className="footer-link-button" onClick={() => window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT))}>Donner mon avis</button>}
    </footer>
  );
}
