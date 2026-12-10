import React from 'react';
import './atomesLessonFigures.css';

const core = '#ffcc7b';
const electron = '#3d76df';
const moleculeO = '#c43854';
const moleculeH = '#e5f1ff';

function Frame({ children, caption }) {
  return <figure className="atomes-course-figure">
    {children}
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function AtomStructureFigure() {
  const protons = Array.from({ length: 6 }, (_, index) => {
    const angle = index * Math.PI / 3;
    return [104 + 21 * Math.cos(angle), 83 + 21 * Math.sin(angle)];
  });
  const neutrons = Array.from({ length: 6 }, (_, index) => {
    const angle = index * Math.PI / 3 + Math.PI / 6;
    return [104 + 37 * Math.cos(angle), 83 + 37 * Math.sin(angle)];
  });
  const electrons = [[105, 18], [158, 44], [168, 102], [123, 143], [51, 117], [49, 49]];
  return <Frame caption="Carbone 12, schéma non à l’échelle. Les points bleus représentent les électrons, pas des trajectoires.">
    <svg viewBox="0 0 310 165" role="img" aria-label="Carbone 12 : noyau de six protons et six neutrons, entouré de six électrons.">
      <ellipse cx="104" cy="82" rx="79" ry="73" fill="none" stroke="currentColor" opacity=".3" strokeDasharray="4 5" />
      {neutrons.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="#91a2bc" />)}
      {protons.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={8} fill={core} /><text x={x} y={y + 3} textAnchor="middle" fill="#683d10" fontSize="10">+</text></g>)}
      {electrons.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={8} fill={electron} /><text x={x} y={y + 3} textAnchor="middle" fill="#fff" fontSize="10">−</text></g>)}
      <path d="M143 79 H195 M170 104 L195 126" fill="none" stroke="currentColor" opacity=".6" />
      <text x="202" y="69" fontWeight="bold">Noyau</text>
      <text x="202" y="86" fontSize="11">6 protons (+)</text>
      <text x="202" y="101" fontSize="11">6 neutrons</text>
      <text x="202" y="129" fontWeight="bold">6 électrons (−)</text>
    </svg>
  </Frame>;
}

export function IonChargeFigure() {
  const items = [
    { atom: 'Na', ion: 'Na⁺', action: '− 1 électron', before: '11 p⁺ / 11 e⁻', after: '11 p⁺ / 10 e⁻', charge: 'Charge +1' },
    { atom: 'Cl', ion: 'Cl⁻', action: '+ 1 électron', before: '17 p⁺ / 17 e⁻', after: '17 p⁺ / 18 e⁻', charge: 'Charge −1' },
  ];
  return <Frame caption="Dans les deux cas, le nombre de protons ne change pas. p⁺ = proton ; e⁻ = électron.">
    <div className="atomes-ion-grid" role="list" aria-label="Formation d’un cation et d’un anion">
      {items.map(({ atom, ion, action, before, after, charge }) => <div className="atomes-ion-row" key={atom} role="listitem">
        <div><strong>{atom}</strong><span>{before}</span></div>
        <div className="atomes-ion-arrow"><span>{action}</span><b aria-hidden="true">→</b></div>
        <div><strong>{ion}</strong><span>{after}</span><small>{charge}</small></div>
      </div>)}
    </div>
  </Frame>;
}

function Water({ x }) {
  return <g transform={`translate(${x},52)`}>
    <path d="M-19 18 0 0 19 18" fill="none" stroke="#6884a2" strokeWidth="5" />
    <circle r="16" fill={moleculeO} /><text fill="#fff" y="4" textAnchor="middle">O</text>
    {[-21, 21].map(h => <g key={h}><circle cx={h} cy="20" r="13" fill={moleculeH} stroke="#6688ab" /><text x={h} y="24" textAnchor="middle" fill="#183258">H</text></g>)}
  </g>;
}

export function MoleculeReadingFigure() {
  return <Frame caption="Le 3 multiplie toute la formule : 3 × 2 = 6 atomes H et 3 × 1 = 3 atomes O.">
    <svg viewBox="0 0 310 104" role="img" aria-label="Trois molécules d’eau séparées, chacune avec deux atomes H liés à un atome O.">
      <text x="155" y="23" textAnchor="middle" fontWeight="bold"><tspan fill="#3468cf">3</tspan> H₂O</text>
      {[57, 155, 253].map(x => <Water key={x} x={x} />)}
    </svg>
  </Frame>;
}
