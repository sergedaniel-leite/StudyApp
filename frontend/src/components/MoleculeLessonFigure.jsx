import React, { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import './MoleculeLessonFigure.css';

const START = { yaw: -.38, pitch: .56 };
const TAU = Math.PI * 2;
const N = [0, 0, 0];
// Three equivalent H positions. Their common plane sits below the nitrogen.
const HYDROGENS = Array.from({ length: 3 }, (_, i) => {
  const phi = Math.PI / 2 + i * TAU / 3;
  return [Math.cos(phi), -.40, Math.sin(phi)];
});
const CLOUD = [.0, .66, .0];
const CONTROLS = [
  [ArrowLeft, 'Tourner à gauche', -.3, 0],
  [ArrowRight, 'Tourner à droite', .3, 0],
  [ArrowUp, 'Incliner vers le haut', 0, .24],
  [ArrowDown, 'Incliner vers le bas', 0, -.24],
  [RotateCcw, 'Réinitialiser la molécule', 0, 0],
];
const KEY_MAP = { ArrowLeft: [-.3, 0], ArrowRight: [.3, 0], ArrowUp: [0, .24], ArrowDown: [0, -.24] };

function project([x, y, z], { yaw, pitch }) {
  const u = x * Math.cos(yaw) - z * Math.sin(yaw);
  const w = x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    130 + 65 * u,
    90 - 65 * (y * Math.cos(pitch) - w * Math.sin(pitch)),
    y * Math.sin(pitch) + w * Math.cos(pitch),
  ];
}

function Atom({ point, symbol, radius }) {
  return <g className={symbol === 'N' ? 'molecule-nitrogen' : 'molecule-hydrogen'}>
    <circle cx={point[0]} cy={point[1]} r={radius} />
    <text x={point[0]} y={point[1]} textAnchor="middle" dominantBaseline="central">{symbol}</text>
  </g>;
}

export default function MoleculeLessonFigure() {
  const titleId = useId();
  const helpId = useId();
  const drag = useRef(null);
  const [pose, setPose] = useState(START);
  const turn = (yaw, pitch) => setPose(old => ({
    yaw: (old.yaw + yaw) % TAU,
    pitch: Math.max(-1.35, Math.min(1.35, old.pitch + pitch)),
  }));

  const center = project(N, pose);
  const protons = HYDROGENS.map(point => project(point, pose));
  const pair = project(CLOUD, pose);
  const layers = [
    { depth: center[2], key: 'N', render: <Atom point={center} symbol="N" radius={17} /> },
    { depth: pair[2], key: 'pair', render: <g className="molecule-cloud">
      <ellipse cx={pair[0]} cy={pair[1]} rx="15" ry="11" />
      <circle cx={pair[0] - 3.4} cy={pair[1]} r="2" />
      <circle cx={pair[0] + 3.4} cy={pair[1]} r="2" />
    </g> },
    ...protons.flatMap((point, i) => [
      { depth: (center[2] + point[2]) / 2, key: 'bond' + i, render: <line className="molecule-bond" x1={center[0]} y1={center[1]} x2={point[0]} y2={point[1]} /> },
      { depth: point[2], key: 'H' + i, render: <Atom point={point} symbol="H" radius={12} /> },
    ]),
  ].sort((a, b) => a.depth - b.depth);

  return <figure className="molecule-lesson" aria-labelledby={titleId}>
    <figcaption className="molecule-lesson-title" id={titleId}>L’ammoniac (NH₃) : de Lewis à la 3D</figcaption>
    <div className="molecule-lesson-views">
      <div className="molecule-lesson-view">
        <strong>Schéma de Lewis</strong>
        <svg viewBox="0 0 170 150" role="img" aria-label="L’azote central porte trois liaisons simples avec des hydrogènes et un doublet non liant, représenté par deux points.">
          <g className="molecule-bond" aria-hidden="true">
            <path d="M56 77H70 M100 77H114 M85 92V112" fill="none" />
          </g>
          <g className="molecule-lewis-symbols" textAnchor="middle" dominantBaseline="central" aria-hidden="true">
            <text x="85" y="77">N</text><text x="44" y="77">H</text><text x="126" y="77">H</text><text x="85" y="126">H</text>
          </g>
          <g className="molecule-cloud" aria-hidden="true"><circle cx="80" cy="58" r="2.6" /><circle cx="90" cy="58" r="2.6" /></g>
        </svg>
      </div>
      <div className="molecule-lesson-view">
        <strong>Forme dans l’espace</strong>
        <svg className="molecule-lesson-stage" viewBox="0 0 260 180" role="img" aria-label="Modèle 3D de l’ammoniac" aria-describedby={helpId} tabIndex={0}
          onKeyDown={event => {
            const step = KEY_MAP[event.key];
            if (Array.isArray(step)) { event.preventDefault(); turn(...step); }
            else if (event.key === 'Home') { event.preventDefault(); setPose(START); }
          }}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const previous = drag.current;
            if (previous?.id !== event.pointerId) return;
            turn((event.clientX - previous.x) * .014, (event.clientY - previous.y) * .014);
            drag.current = { ...previous, x: event.clientX, y: event.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}>
          <polygon className="molecule-base" points={protons.map(([x, y]) => `${x},${y}`).join(' ')} aria-hidden="true" />
          {layers.map(({ key, render }) => <g key={key} aria-hidden="true">{render}</g>)}
        </svg>
        <div className="molecule-lesson-controls" role="group" aria-label="Orientation de la molécule">
          {CONTROLS.map(([Icon, label, yaw, pitch]) => <button key={label} type="button" aria-label={label} title={label}
            onClick={() => (yaw || pitch) ? turn(yaw, pitch) : setPose(START)}><Icon size={17} aria-hidden="true" /></button>)}
        </div>
        <small id={helpId}>Glisse ou utilise les flèches pour tourner la molécule.</small>
      </div>
    </div>
    <div className="molecule-lesson-note">
      <strong>Les deux points représentent le doublet non liant, pas un atome.</strong> Le doublet occupe de la place autour de l’azote. Les trois hydrogènes forment la base triangulaire, et l’azote est au sommet : la molécule a une forme pyramidale.
    </div>
  </figure>;
}
