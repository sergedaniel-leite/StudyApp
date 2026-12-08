import OpticsFigure from './OpticsFigure';
import { opticsExerciseFigure } from '../opticsVisuals';
import ElectricityFigure from './ElectricityFigure';
import { electricityExerciseFigure } from '../electricityVisuals';
import React from 'react';
import { exerciseVisual } from '../exerciseVisuals';
import GeometryDiagram from './GeometryDiagram';
import SecondeVisual from './SecondeVisual';

function Mark({ x, y, label, className = '' }) {
  return label && <text x={x} y={y} className={className} textAnchor="middle">{label}</text>;
}

function Triangle({ data, correction }) {
  const { labels: [left, base, diagonal], right, unknown, vertices } = data;
  // Do not display a right-angle mark for a converse question until the correction.
  const markRight = right || (correction && data.rightInSolution);
  return <svg viewBox="0 0 320 202" aria-hidden="true" focusable="false">
    <path className="visual-edge" d={markRight ? 'M78 42 V159 H258 Z' : 'M92 39 L78 159 H258 Z'} />
    {markRight && <path className="visual-measure" d="M78 145 H92 V159" />}
    {vertices && <>
      <Mark x={64} y={180} label={vertices[0]} />
      <Mark x={64} y={35} label={vertices[1]} />
      <Mark x={272} y={177} label={vertices[2]} />
    </>}
    <Mark x={41} y={104} label={left} />
    <Mark x={168} y={184} label={base} className={base === '?' ? 'visual-target' : ''} />
    <Mark x={193} y={86} label={diagonal} className={unknown === 'hypoténuse' ? 'visual-target' : ''} />
  </svg>;
}

function Box({ data }) {
  const { edges: [length, depth, height], base, shape } = data;
  const shift = shape === 'Cube' ? 22 : 0;
  return <svg viewBox="0 0 320 205" aria-hidden="true" focusable="false">
    {!!base && <path className="visual-face visual-highlight" d="M75 143 H202 L246 109 H119 Z" />}
    <path className="visual-face" d={`M${75 + shift} 62 H202 L246 28 H${119 + shift} Z`} />
    <path className="visual-edge" d={`M${75 + shift} 62 H202 L246 28 H${119 + shift} Z M${75 + shift} 62 V143 H202 L246 109 V28 M202 62 V143`} />
    <path className="visual-hidden" d={`M${75 + shift} 143 L${119 + shift} 109 H246 M${119 + shift} 109 V28`} />
    <Mark x={139 + shift / 2} y={167} label={length} />
    <Mark x={250} y={146} label={depth} />
    <Mark x={41 + shift} y={107} label={height} />
    {base && <Mark x={151} y={132} label={base} className="visual-target" />}
  </svg>;
}

function Cylinder({ data }) {
  return <svg viewBox="0 0 320 205" aria-hidden="true" focusable="false">
    <ellipse cx="145" cy="52" rx="72" ry="25" className="visual-face visual-edge" />
    <path d="M73 151 V52 M217 52 V151 M73 151 A72 25 0 0 0 217 151" className="visual-edge" />
    <path d="M73 151 A72 25 0 0 1 217 151" className="visual-hidden" />
    <path d="M145 52 H215 M232 52 H252 M242 52 V151 M232 151 H252" className="visual-measure" />
    <circle cx="145" cy="52" r="3" className="visual-dot" />
    <Mark x={175} y={45} label={data.radius} className="visual-target" />
    <Mark x={273} y={106} label={data.height} className="visual-target" />
  </svg>;
}

function Thales({ data, correction }) {
  return <svg viewBox="0 0 320 205" aria-hidden="true" focusable="false">
    <path d="M39 156 H267 L230 31 Z M169 156 L148 84.75" className="visual-edge" />
    {correction && <>
      <path d="M40 166 H267 M40 173 H169" className="visual-measure" />
      <path d="M34 146 L225 21 M29 139 L138 67.75" className="visual-other" />
    </>}
    <Mark x={28} y={178} label="A" />
    <Mark x={283} y={161} label="B" />
    <Mark x={234} y={25} label="C" />
    <Mark x={172} y={185} label="D" />
    <Mark x={133} y={86} label="E" />
    <Mark x={106} y={194} label={data.length} className={correction ? 'visual-target' : ''} />
    <Mark x={77} y={111} label="?" className={correction ? 'visual-pair' : 'visual-target'} />
  </svg>;
}

function describe(data, correction) {
  switch (data.type) {
    case 'triangle': {
      const known = data.labels.filter((label) => label && label !== '?').join(' et ');
      return [
        data.right || (correction && data.rightInSolution) ? 'Triangle rectangle.' : 'Triangle, sans indication d’angle droit.',
        data.vertices ? 'Sommets A, B et C ; angle droit en A.' : '',
        known ? `Longueurs indiquées : ${known}.` : '',
        data.unknown ? `Longueur cherchée : ${data.unknown}.` : '',
      ].filter(Boolean).join(' ');
    }
    case 'box': {
      if (data.shape === 'Cube') return `Cube, arêtes de ${data.edges[0]}.`;
      if (data.base) return `Pavé droit, aire de la base : ${data.base} ; hauteur : ${data.edges[2]}.`;
      return `Pavé droit, arêtes de ${data.edges.join(', ')}.`;
    }
    case 'cylinder':
      return `Cylindre, rayon de la base : ${data.radius} ; hauteur : ${data.height}.`;
    case 'thales':
      return `Triangle ABC avec D sur AB, E sur AC et DE parallèle à BC. AD mesure ${data.length}. On cherche AE.`;
  }
}

export default function ExerciseVisual({ statement, diagram, correction = false }) {
  if (diagram?.type === 'seconde_visual') return correction ? null : <SecondeVisual diagram={diagram} />;
  const data = exerciseVisual(statement);
  const electricity = electricityExerciseFigure(statement, correction);
  if (electricity) return <ElectricityFigure kind={electricity} />;
  const optics = opticsExerciseFigure(statement, correction);
  if (optics) return <OpticsFigure kind={optics} />;
  if (!data) return correction ? null : <GeometryDiagram diagram={diagram} />;
  if (correction && data.type !== 'thales' && !data.rightInSolution) return null;
  return <figure className="exercise-visual">
    <div role="img" aria-label={describe(data, correction)}>
      {data.type === 'triangle' && <Triangle data={data} correction={correction} />}
      {data.type === 'box' && <Box data={data} />}
      {data.type === 'cylinder' && <Cylinder data={data} />}
      {data.type === 'thales' && <Thales data={data} correction={correction} />}
    </div>
    <figcaption>{data.type === 'box' && data.base ? 'Base colorée · ' : ''}Schéma non à l’échelle.</figcaption>
    {correction && data.type === 'thales' && <p className="visual-ratios">
      <span className="visual-target">AB</span> / <span className="visual-pair">AC</span> = <span className="visual-target">AD</span> / <span className="visual-pair">AE</span>
    </p>}
  </figure>;
}
