import React, { useId, useState } from 'react';
import './forcesUniversLessonFigures.css';

export function BalancedForcesLessonFigure() {
  const marker = useId();
  return <figure className="forces-univers-figure">
    <strong>Deux actions sur la même caisse</strong>
    <svg viewBox="0 0 320 158" role="img" aria-label="Caisse au repos sur une table. Son poids de 15 newtons est dirigé vers le bas. La force de la table, également de 15 newtons, est dirigée vers le haut.">
      <defs>
        <marker id={marker + '-table'} markerWidth="7" markerHeight="7" viewBox="0 0 8 8" refX="6.5" refY="4" orient="auto"><path d="M1 1L7 4L1 7" className="forces-univers-table" /></marker>
        <marker id={marker + '-weight'} markerWidth="7" markerHeight="7" viewBox="0 0 8 8" refX="6.5" refY="4" orient="auto"><path d="M1 1L7 4L1 7" className="forces-univers-weight" /></marker>
      </defs>
      <rect x="121" y="49" width="70" height="57" rx="5" className="forces-univers-box" />
      <line x1="99" y1="106" x2="221" y2="106" className="forces-univers-ground" />
      <line x1="156" y1="106" x2="156" y2="62" className="forces-univers-table" markerEnd={`url(#${marker}-table)`} />
      <line x1="156" y1="77" x2="156" y2="121" className="forces-univers-weight" markerEnd={`url(#${marker}-weight)`} />
      <circle cx="156" cy="106" r="3" className="forces-univers-contact" />
      <circle cx="156" cy="77" r="3" className="forces-univers-centre" />
      <path className="forces-univers-guide" d="M160 61 H196 L203 54 M151 122 H100 L93 130" />
      <g className="forces-univers-font">
        <text x="206" y="49">Force de la table</text>
        <text x="206" y="64">15 N vers le haut</text>
        <text x="11" y="131">Poids de la caisse</text>
        <text x="11" y="146">15 N vers le bas</text>
      </g>
    </svg>
    <figcaption>La force de la table s’applique au contact. Le poids s’applique au centre de gravité. Les flèches ont la même longueur mais pointent en sens opposés.</figcaption>
  </figure>;
}

const DISTANCE_ROWS = [
  { label: 'Terre → Lune', exponent: 5.5843, display: '3,84 × 10⁵ km', time: '1,28 s', note: 'Un signal lumineux revient de la Lune après environ 2,56 s : il a parcouru deux fois cette distance.' },
  { label: 'Terre → Soleil', exponent: 8.1761, display: '1,50 × 10⁸ km', time: '8 min 20 s', note: 'La lumière du Soleil que nous recevons maintenant a quitté notre étoile il y a environ huit minutes.' },
  { label: 'Une année-lumière', exponent: 12.9768, display: '9,46 × 10¹² km', time: '1 an', note: 'Une année-lumière indique la distance que la lumière parcourt en un an, pas une durée.' },
];

export function UniverseDistancesLessonFigure() {
  const [selected, setSelected] = useState(0);
  const position = (exponent) => 27 + (exponent - 5) * 32;
  const item = DISTANCE_ROWS[selected];
  return <figure className="forces-univers-figure">
    <strong>Comparer les distances et les temps de trajet de la lumière</strong>
    <div className="forces-univers-controls" role="group" aria-label="Choisir une distance">
      {DISTANCE_ROWS.map(({ label }, i) => <button key={label} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>{label}</button>)}
    </div>
    <svg viewBox="0 0 310 70" role="img" aria-label={`Sur l’échelle logarithmique : ${item.label}, ${item.display}.`}>
      <line x1="27" y1="27" x2="283" y2="27" className="forces-univers-ground" />
      {[5, 6, 7, 8, 9, 10, 11, 12, 13].map((e) => <g key={e}>
        <line x1={position(e)} y1="22" x2={position(e)} y2="34" className="forces-univers-ground" />
        <text x={position(e)} y="51" textAnchor="middle" className="forces-univers-font">10<tspan dy="-5" fontSize="8">{e}</tspan></text>
      </g>)}
      <circle cx={position(item.exponent)} cy="27" r="6" className="forces-univers-marker" />
      <text x="155" y="66" textAnchor="middle" className="forces-univers-font">Distance en kilomètres</text>
    </svg>
    <figcaption aria-live="polite">
      <strong>{item.display} · {item.time} pour la lumière.</strong> {item.note}
    </figcaption>
    <p className="forces-univers-scale-note">L’échelle est logarithmique : entre deux graduations, la distance est multipliée par 10.</p>
  </figure>;
}
