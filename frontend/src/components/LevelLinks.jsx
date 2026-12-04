import React from 'react';
import { Link } from 'react-router-dom';

export const levels = ['6e', '5e', '4e', '3e'];

export default function LevelLinks({ active, subject }) {
  return <nav className="parcours-levels" aria-label="Choisir une classe">
    {levels.map((level) => <Link key={level} to={`/college/${level}${subject ? `?matiere=${encodeURIComponent(subject)}` : ''}`}
      aria-current={active === level ? 'page' : undefined}>{level}</Link>)}
  </nav>;
}

