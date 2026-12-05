import React from 'react';
import { Link } from 'react-router-dom';

import { levels, levelPath, levelLabel } from '../schoolLevels';

export { levels };

export default function LevelLinks({ active, subject }) {
  return <nav className="parcours-levels" aria-label="Choisir une classe">
    {levels.map((level) => <Link key={level} to={`${levelPath(level)}${subject ? `?matiere=${encodeURIComponent(subject)}` : ''}`}
      aria-current={active === level ? 'page' : undefined}>{levelLabel(level)}</Link>)}
  </nav>;
}

