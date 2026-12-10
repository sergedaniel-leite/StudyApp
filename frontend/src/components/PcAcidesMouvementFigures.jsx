import React, { useState } from 'react';
import './pcAcidesMouvementFigures.css';

const phOptions = [
  { value: 3.8, label: 'Solution A : pH 3,8' },
  { value: 7, label: 'Solution B : pH 7' },
  { value: 10.2, label: 'Solution C : pH 10,2' },
];
const number = n => String(n).replace('.', ',');

export function AcidityScaleFigure() {
  const [selected, setSelected] = useState(phOptions[0].value);
  const x = 26 + selected * 20;
  const classification = selected < 7 ? 'acide' : selected > 7 ? 'basique' : 'neutre';
  return <figure className="pc3e-sequence-figure">
    <strong>Où se place cette solution sur l’échelle de pH ?</strong>
    <div className="pc3e-figure-controls" role="group" aria-label="Choisir la solution">
      {phOptions.map(option => <button key={option.value} type="button" onClick={() => setSelected(option.value)}
        aria-pressed={option.value === selected}>{option.label}</button>)}
    </div>
    <svg viewBox="0 0 332 102" role="img"
      aria-label={`Échelle de pH de 0 à 14. Neutralité à 7. Le repère vaut ${number(selected)}, solution ${classification}.`}>
      <path d="M26 51 H166" stroke="#ae4c40" strokeWidth="10" strokeLinecap="round" />
      <path d="M166 51 H306" stroke="#2f726c" strokeWidth="10" strokeLinecap="round" />
      <line x1="166" x2="166" y1="39" y2="68" className="pc3e-figure-reference" />
      <circle cx={x} cy="51" r="8" className="pc3e-figure-cursor" />
      <text x={x} y="28" textAnchor="middle" className="pc3e-figure-value">{number(selected)}</text>
      <g textAnchor="middle" className="pc3e-figure-ticks">
        <text x="26" y="75">0</text><text x="166" y="85">7</text><text x="306" y="75">14</text>
        <text x="86" y="88">Acide</text><text x="246" y="88">Basique</text>
      </g>
    </svg>
    <figcaption aria-live="polite">
      <strong>pH {number(selected)} : solution {classification}.</strong>{' '}
      {selected < 7 ? 'Le repère est à gauche de 7.' : selected > 7 ? 'Le repère est à droite de 7.' : 'Le repère est exactement sur 7.'}
    </figcaption>
  </figure>;
}

const motions = [
  { title: 'Uniforme', positions: [0, 2, 4, 6], caption: 'Les écarts sont constants : 2 m, 2 m, 2 m.' },
  { title: 'Accéléré', positions: [0, 1, 3, 6], caption: 'Les écarts augmentent : 1 m, 2 m, 3 m.' },
  { title: 'Ralenti', positions: [0, 3, 5, 6], caption: 'Les écarts diminuent : 3 m, 2 m, 1 m.' },
];

export function MotionPositionsFigure() {
  const [index, setIndex] = useState(0);
  const { positions, title, caption } = motions[index];
  const coord = m => 36 + m * 43;
  return <figure className="pc3e-sequence-figure">
    <strong>Un cliché par seconde, quatre positions</strong>
    <div className="pc3e-figure-controls" role="group" aria-label="Choisir le type de mouvement">
      {motions.map((motion, i) => <button key={motion.title} type="button" onClick={() => setIndex(i)}
        aria-pressed={index === i}>{motion.title}</button>)}
    </div>
    <svg viewBox="0 0 332 105" role="img"
      aria-label={`Mouvement rectiligne ${title.toLowerCase()}. Positions en mètres à 0, 1, 2 et 3 secondes : ${positions.join(', ')}.`}>
      <path d="M26 49 H309 M302 43 L309 49 L302 55" className="pc3e-figure-reference" />
      {positions.map((m, i) => <g key={i} textAnchor="middle">
        <circle cx={coord(m)} cy="49" r="7" className="pc3e-figure-cursor" />
        <text x={coord(m)} y="27" className="pc3e-figure-ticks">{i} s</text>
        <text x={coord(m)} y="74" className="pc3e-figure-value">{m} m</text>
      </g>)}
      <text x="166" y="96" textAnchor="middle" className="pc3e-figure-ticks">Distance depuis le départ</text>
    </svg>
    <figcaption aria-live="polite"><strong>{title}.</strong> {caption} Entre deux clichés, il s’écoule toujours 1 s.</figcaption>
  </figure>;
}
