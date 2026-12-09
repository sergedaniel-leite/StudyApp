import React, { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import './SpaceLinesLessonFigure.css';

const initialView = { yaw: -.45, pitch: .46 };
const extent = 1.65;
const marks = [-1.1, -.55, 0, .55, 1.1];
const cases = {
  secante: {
    label: 'Sécante',
    description: 'La droite d coupe le plan P en un seul point, I.',
    a: [-1.5, -.8, -.9], b: [1.5, .8, .9],
  },
  parallele: {
    label: 'Parallèle',
    description: 'La droite d est strictement parallèle au plan P : elle ne le rencontre pas.',
    a: [-1.5, -.5, .72], b: [1.5, .95, .72],
  },
  contenue: {
    label: 'Contenue',
    description: 'La droite d est contenue dans le plan P : tous ses points appartiennent à P.',
    a: [-1.5, -.95, 0], b: [1.5, .55, 0],
  },
};
const origin = [0, 0, 0];
const controls = [
  [ArrowLeft, 'Tourner à gauche', -.25, 0, 'ArrowLeft'],
  [ArrowRight, 'Tourner à droite', .25, 0, 'ArrowRight'],
  [ArrowUp, 'Incliner vers le haut', 0, .18, 'ArrowUp'],
  [ArrowDown, 'Incliner vers le bas', 0, -.18, 'ArrowDown'],
  [RotateCcw, 'Réinitialiser la vue', 0, 0, 'Home'],
];
const formatPoints = points => points.map(p => p.join(',')).join(' ');

export default function SpaceLinesLessonFigure() {
  const titleId = useId();
  const hintId = useId();
  const normalArrowId = useId();
  const [picked, setPicked] = useState('secante');
  const [view, setView] = useState(initialView);
  const drag = useRef(null);
  const scene = cases[picked];
  const project = ([x, y, z]) => {
    const sx = x * Math.cos(view.yaw) - y * Math.sin(view.yaw);
    const depth = x * Math.sin(view.yaw) + y * Math.cos(view.yaw);
    const sy = z * Math.cos(view.pitch) + depth * Math.sin(view.pitch);
    return [180 + 64 * sx, 125 - 64 * sy];
  };
  const path = (...points) => formatPoints(points.map(project));
  const turn = (yaw, pitch) => setView(v => ({
    yaw: (v.yaw + yaw) % (2 * Math.PI),
    pitch: Math.max(.17, Math.min(1.05, v.pitch + pitch)),
  }));
  const run = ([, , yaw, pitch]) => yaw || pitch ? turn(yaw, pitch) : setView(initialView);
  const [bx, by] = project(scene.b);
  const [nx, ny] = project([-1.02, .38, 1.02]);
  const [px, py] = project([-1.35, -1.35, 0]);
  const [ix, iy] = project(origin);
  return (
    <figure className="space-lesson" aria-labelledby={titleId}>
      <figcaption className="space-lesson-heading">
        <strong id={titleId}>Une droite et un plan dans l’espace</strong>
        <small id={hintId}>Glisse la figure ou utilise les flèches pour changer de point de vue.</small>
      </figcaption>
      <div className="space-lesson-cases" role="group" aria-label="Position de la droite par rapport au plan">
        {Object.entries(cases).map(([key, { label }]) => (
          <button type="button" key={key} aria-pressed={key === picked} onClick={() => setPicked(key)}>{label}</button>
        ))}
      </div>
      <svg className="space-lesson-stage" viewBox="0 0 360 260" role="img"
        aria-label={scene.description} aria-describedby={hintId} tabIndex={0}
        onKeyDown={event => {
          const control = controls.find(entry => entry[4] === event.key);
          if (!control) return;
          event.preventDefault();
          run(control);
        }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const previous = drag.current;
          if (!previous || previous.id !== event.pointerId) return;
          turn((event.clientX - previous.x) * .012, (event.clientY - previous.y) * .012);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <defs>
          <marker id={normalArrowId} markerWidth="8" markerHeight="8" viewBox="0 0 8 8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--space-normal)" />
          </marker>
        </defs>
        <polygon points={path([-extent, -extent, 0], [extent, -extent, 0], [extent, extent, 0], [-extent, extent, 0])} className="space-lesson-plane" />
        {marks.map(m => <g key={m} className="space-lesson-grid">
          <polyline points={path([-extent, m, 0], [extent, m, 0])} />
          <polyline points={path([m, -extent, 0], [m, extent, 0])} />
        </g>)}
        <text className="space-label plane" x={px} y={py} dy="5">P</text>
        <polyline points={path([-1.02, .38, 0], [-1.02, .38, 1.02])} className="space-lesson-normal" markerEnd={`url(#${normalArrowId})`} />
        <text className="space-label normal" x={nx} y={Math.max(ny - 11, 12)}>n⃗</text>
        {picked === 'secante' && <polyline points={path(scene.a, origin)} className="space-lesson-line behind" />}
        <polyline points={path(picked === 'secante' ? origin : scene.a, scene.b)} className="space-lesson-line" />
        <text className="space-label line" x={bx} y={Math.max(by - 13, 12)}>d</text>
        {picked === 'secante' && <g className="space-lesson-intersection">
          <circle cx={ix} cy={iy} r="5" /><text className="space-label line" x={ix+10} y={iy+17}>I</text>
        </g>}
      </svg>
      <div className="space-lesson-note" aria-live="polite">
        <strong>{scene.description}</strong>
        <span>Le vecteur n⃗ est normal au plan P : il est perpendiculaire au plan.</span>
      </div>
      <div className="space-lesson-controls" role="group" aria-label="Orientation de la figure">
        {controls.map(([Icon, label, ...rest]) => <button type="button" key={label} aria-label={label} title={label}
          onClick={() => run([Icon, label, ...rest])}><Icon size={18} aria-hidden="true" /></button>)}
      </div>
    </figure>
  );
}
