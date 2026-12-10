import React, { useId, useState } from 'react';
import './TransformationLessonFigures.css';

const O = [168, 111];
const ISOMETRY_TRIANGLE = [[212, 85], [240, 91], [220, 121]];
const HOMOTHETY_TRIANGLE = [[207, 78], [245, 106], [210, 131]];
const MAPS = [
  { title: 'Translation', mark: 'shift', map: ([x, y]) => [x - 129, y - 25],
    note: 'Les trois sommets se déplacent selon la même flèche. Le triangle ne tourne pas.' },
  { title: 'Rotation', mark: 'turn', map: ([x, y]) => [O[0] + y - O[1], O[1] - (x - O[0])],
    note: 'La figure effectue un quart de tour dans le sens inverse des aiguilles d’une montre. OA et OA′ ont la même longueur.' },
  { title: 'Symétrie axiale', mark: 'axis', map: ([x, y]) => [2 * O[0] - x, y],
    note: 'L’axe vertical coupe [AA′] en son milieu et à angle droit. A et A′ sont à la même distance de l’axe.' },
  { title: 'Symétrie centrale', mark: 'center', map: ([x, y]) => [2 * O[0] - x, 2 * O[1] - y],
    note: 'Le demi-tour place A′ de l’autre côté de O. Les points A, O et A′ sont alignés et OA = OA′.' },
];
const RATIOS = [1.5, 0.5, -0.5, -1, -1.5];
const ratioText = (k) => String(k).replace('-', '−').replace('.', ',');
const points = (vertices) => vertices.map((p) => p.join(',')).join(' ');
const imageOf = ([x, y], k) => [O[0] + k * (x - O[0]), O[1] + k * (y - O[1])];

function Guide({ from, to, end, extraClass = '' }) {
  return <line className={`transformation-guide ${extraClass}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd={end} />;
}

function Mark({ p, name, dx = 0, dy = -9, image = false }) {
  return <g className={image ? 'transformation-image-mark' : 'transformation-origin-mark'}>
    <circle cx={p[0]} cy={p[1]} r="3.1" />
    <text x={p[0] + dx} y={p[1] + dy} textAnchor="middle">{name}</text>
  </g>;
}

function Center() {
  return <g className="transformation-center">
    <circle cx={O[0]} cy={O[1]} r="3.2" />
    <text x={O[0]} y={O[1] + 20} textAnchor="middle">O</text>
  </g>;
}

function Legend() {
  return <div className="transformation-legend" aria-hidden="true">
    <span><i /> Figure de départ</span><span><i /> Image</span>
  </div>;
}

function Drawing({ title, children }) {
  const id = useId();
  return <svg viewBox="0 0 336 200" role="img" aria-labelledby={`${id}-title`}>
    <title id={`${id}-title`}>{title}</title>
    <defs>
      <pattern id={`${id}-grid`} patternUnits="userSpaceOnUse" width="14" height="14">
        <path className="transformation-grid" d="M 0 14 V 0 H 14" />
      </pattern>
      <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path className="transformation-marker" d="M1 1L7 4L1 7" />
      </marker>
    </defs>
    <rect x="1" y="1" width="334" height="198" rx="8" fill={`url(#${id}-grid)`} />
    <g aria-hidden="true">{children(`url(#${id}-arrow)`)}</g>
  </svg>;
}

export function IsometriesLessonFigure() {
  const [selected, setSelected] = useState(0);
  const item = MAPS[selected];
  const target = ISOMETRY_TRIANGLE.map(item.map);
  const [a] = ISOMETRY_TRIANGLE;
  const [b] = target;
  return <figure className="transformation-figure">
    <strong>Un triangle, quatre déplacements</strong>
    <div className="transformation-controls" role="group" aria-label="Choisir la transformation">
      {MAPS.map((mode, index) => <button key={mode.mark} type="button" aria-pressed={selected === index}
        onClick={() => setSelected(index)}>{mode.title}</button>)}
    </div>
    <Drawing title={`${item.title} du triangle : ${item.note}`}>
      {(arrow) => <>
        {item.mark === 'axis' && <>
          <line className="transformation-axis" x1={O[0]} x2={O[0]} y1="13" y2="185" />
          <text x={O[0] + 9} y="24">Axe</text>
          <Guide from={a} to={b} />
          <path className="transformation-marker" d="M168 77h8v8" />
        </>}
        {item.mark === 'shift' && ISOMETRY_TRIANGLE.map((point, index) =>
          <Guide key={index} from={point} to={target[index]} end={arrow} />)}
        {item.mark === 'center' && <Guide from={a} to={b} />}
        {item.mark === 'turn' && <>
          <Guide from={O} to={a} /><Guide from={O} to={b} />
          <path className="transformation-marker" d="M195.55 94.69 A32 32 0 0 0 151.69 83.45" markerEnd={arrow} />
          <text x="179" y="78" textAnchor="middle">90°</text>
        </>}
        {(item.mark === 'center' || item.mark === 'turn') && <Center />}
        <polygon className="transformation-original" points={points(ISOMETRY_TRIANGLE)} />
        <polygon className="transformation-image" points={points(target)} />
        <Mark p={a} name="A" />
        <Mark p={b} name="A′" image />
      </>}
    </Drawing>
    <Legend />
    <figcaption aria-live="polite">{item.note}</figcaption>
  </figure>;
}

export function HomothetyLessonFigure() {
  const [k, setK] = useState(-1.5);
  const target = HOMOTHETY_TRIANGLE.map((p) => imageOf(p, k));
  const size = Math.abs(k) > 1 ? 'Agrandissement' : Math.abs(k) < 1 ? 'Réduction' : 'Même taille';
  const position = k < 0 ? 'côté opposé' : 'même côté';
  return <figure className="transformation-figure">
    <strong>Le signe indique le côté, |k| indique la taille</strong>
    <div className="transformation-controls" role="group" aria-label="Rapport de l’homothétie">
      {RATIOS.map((ratio) => <button key={ratio} type="button" aria-pressed={ratio === k}
        onClick={() => setK(ratio)}>k = {ratioText(ratio)}</button>)}
    </div>
    <Drawing title={`Homothétie de centre O, rapport ${ratioText(k)} : ${size}, image du ${position} par rapport à O.`}>
      {() => <>
        {HOMOTHETY_TRIANGLE.map((point, index) => <Guide key={index}
          from={k < 0 ? target[index] : O} to={k > 1 ? target[index] : point} />)}
        <polygon className="transformation-original" points={points(HOMOTHETY_TRIANGLE)} />
        <polygon className="transformation-image" points={points(target)} />
        <Center />
        <Mark p={HOMOTHETY_TRIANGLE[0]} name="A" dx={-3} />
        <Mark p={target[0]} name="A′" image dx={k > 0 ? 9 : -4} dy={k < 0 ? 16 : -6} />
      </>}
    </Drawing>
    <Legend />
    <figcaption aria-live="polite">
      <strong>{size} du {position} de O.</strong> OA′ = {ratioText(Math.abs(k))} × OA.
      {k === -1 && ' C’est une symétrie centrale.'}
    </figcaption>
  </figure>;
}
